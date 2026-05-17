const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const uuid = require('uuid');
const Pattern = require('../models/Pattern');

// In-memory job queue for real-time progress tracking
const jobs = {};

// Ensure uploads/videos directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads', 'videos');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// POST /api/video/generate
exports.generateVideo = async (req, res) => {
  try {
    const { 
      patternId, 
      videoStyle = 'tutorial', 
      speed = 1.0, 
      theme = 'Classic Blue', 
      preset = 'instagram_reel', 
      music = false, 
      voiceover = false 
    } = req.body;

    const jobId = uuid.v4();
    jobs[jobId] = {
      jobId,
      status: 'queued',
      progress: 0,
      message: 'Initializing background job...',
      videoUrl: null,
      error: null,
      createdAt: new Date().toISOString()
    };

    // Return jobId immediately so frontend can poll
    res.json({
      success: true,
      jobId,
      message: 'Video rendering started in background.'
    });

    // Start background process
    processVideoJob(jobId, { patternId, videoStyle, speed, theme, preset, music, voiceover });

  } catch (error) {
    console.error('Video generation route error:', error);
    res.status(500).json({ error: 'Failed to start video job', message: error.message });
  }
};

// GET /api/video/status/:jobId
exports.getJobStatus = async (req, res) => {
  const { jobId } = req.params;
  const job = jobs[jobId];

  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }

  res.json(job);
};

// Background task processing spawned as Python child process
async function processVideoJob(jobId, params) {
  const job = jobs[jobId];
  let tempJsonPath = null;

  try {
    job.status = 'processing';
    job.progress = 10;
    job.message = 'Fetching pattern details...';

    let patternData = null;
    let title = 'Traditional Kolam';
    let difficultyLevel = 'Intermediate';
    let gridLayout = '5x5 Grid';
    let category = 'Pulli Kolam';

    if (params.patternId) {
      try {
        const pattern = await Pattern.findById(params.patternId);
        if (pattern) {
          title = pattern.name;
          difficultyLevel = pattern.difficulty?.level || 'Intermediate';
          gridLayout = pattern.dotGrid ? `${pattern.dotGrid.rows}x${pattern.dotGrid.cols} Grid` : '5x5 Grid';
          category = pattern.category || 'Pulli Kolam';
        }
      } catch (dbErr) {
        console.warn('DB lookup failed, continuing with fallback pattern parameters:', dbErr.message);
      }
    }

    // Procedurally generate elegant coordinates matching this difficulty and style
    // The Python v2 engine generates standard templates or custom grids
    const rows = gridLayout.includes('x') ? parseInt(gridLayout.split('x')[0]) : 5;
    const cols = gridLayout.includes('x') ? parseInt(gridLayout.split('x')[1]) : 5;
    const patType = category.toLowerCase().includes('sikku') ? 'sikku' : 
                   category.toLowerCase().includes('diagonal') ? 'diagonal' : 'pulli';

    // Mock pattern data structure to feed to the Python generator
    // Python CLI will load this pattern structure. 
    // In our CLI wrapper, if strokes list is empty, we will procedurally generate one!
    patternData = {
      title,
      kolam_type: patType,
      dot_grid: gridLayout,
      difficulty: { level: difficultyLevel },
      dots: [], // Python CLI generates these on the fly if empty
      strokes: [],
      generation_params: {
        grid_size: [rows, cols],
        pattern_type: patType,
        spacing: 28,
        seed: Math.floor(Math.random() * 100),
        symmetry: 'both'
      }
    };

    // Write to a temporary JSON file
    tempJsonPath = path.join(__dirname, '..', `temp_pattern_${jobId}.json`);
    fs.writeFileSync(tempJsonPath, JSON.stringify(patternData, null, 2));

    job.progress = 15;
    job.message = 'Launching Python render engine...';

    // Setup CLI paths
    const pythonScript = path.join(__dirname, '..', '..', 'project_new_hackation_kolam', 'video_cli.py');
    const projectDir = path.join(__dirname, '..', '..', 'project_new_hackation_kolam');
    
    // Resolve absolute output dir
    const absoluteOutputDir = uploadsDir;

    // Spawn Python process
    const pythonCmd = 'python'; // or full path to enva virtualenv python: path.join(__dirname, '..', '..', 'enva', 'Scripts', 'python.exe')
    const args = [
      pythonScript,
      '--pattern_file', tempJsonPath,
      '--style', params.videoStyle,
      '--speed', params.speed.toString(),
      '--theme', params.theme,
      '--preset', params.preset,
      '--music', params.music ? 'true' : 'false',
      '--voiceover', params.voiceover ? 'true' : 'false',
      '--output_dir', absoluteOutputDir
    ];

    console.log(`Spawning background process: ${pythonCmd} ${args.join(' ')}`);

    const child = spawn(pythonCmd, args, {
      cwd: projectDir,
      env: { ...process.env, PYTHONPATH: projectDir }
    });

    // Parse stdout for progress updates (e.g., "PROGRESS: 45 - Message")
    child.stdout.on('data', (data) => {
      const output = data.toString().trim();
      const lines = output.split('\n');
      
      for (const line of lines) {
        if (line.startsWith('PROGRESS:')) {
          const match = line.match(/PROGRESS:\s*(\d+)\s*-\s*(.+)/);
          if (match) {
            const progressVal = parseInt(match[1]);
            const statusMsg = match[2];
            
            job.progress = progressVal;
            job.message = statusMsg;
            console.log(`[Job ${jobId}] Progress: ${progressVal}% - ${statusMsg}`);
          }
        } else if (line.startsWith('RESULT:')) {
          const match = line.match(/RESULT:\s*(.+)/);
          if (match) {
            const absolutePath = match[1].trim();
            const filename = path.basename(absolutePath);
            job.videoUrl = `/uploads/videos/${filename}`;
          }
        }
      }
    });

    child.stderr.on('data', (data) => {
      console.error(`[Job ${jobId} Stderr]:`, data.toString());
    });

    child.on('close', async (code) => {
      // Cleanup temp JSON
      if (tempJsonPath && fs.existsSync(tempJsonPath)) {
        fs.unlinkSync(tempJsonPath);
      }

      if (code === 0) {
        job.status = 'completed';
        job.progress = 100;
        job.message = 'Video rendering completed successfully!';
        console.log(`[Job ${jobId}] Asynchronous job succeeded! Video: ${job.videoUrl}`);
        
        // Save video url back to DB if pattern exists
        if (params.patternId && job.videoUrl) {
          try {
            await Pattern.findByIdAndUpdate(params.patternId, { processedImageUrl: job.videoUrl });
          } catch (dbSaveErr) {
            console.error('Failed to link videoUrl in pattern model:', dbSaveErr.message);
          }
        }
      } else {
        job.status = 'failed';
        job.progress = 0;
        job.message = `Subprocess closed with non-zero exit code: ${code}`;
        job.error = `Exit code ${code}`;
        console.error(`[Job ${jobId}] Asynchronous job failed with exit code ${code}`);
      }
    });

  } catch (err) {
    // Cleanup on crash
    if (tempJsonPath && fs.existsSync(tempJsonPath)) {
      fs.unlinkSync(tempJsonPath);
    }
    
    job.status = 'failed';
    job.progress = 0;
    job.message = `System crash: ${err.message}`;
    job.error = err.message;
    console.error(`[Job ${jobId}] Exception in processVideoJob:`, err);
  }
}
