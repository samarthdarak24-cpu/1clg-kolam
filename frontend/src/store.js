import { create } from 'zustand'

// --- Mathematical Simulation Generator (Fallback Engine) ---
export function generateSimulatedAnalysis(fileName = 'unnamed_pattern.png') {
  const isSikku = fileName.toLowerCase().includes('sikku') || fileName.toLowerCase().includes('knot') || fileName.toLowerCase().includes('lotus') || Math.random() > 0.5
  const isMandala = fileName.toLowerCase().includes('mandala') || fileName.toLowerCase().includes('circle') || fileName.toLowerCase().includes('concentric')

  // Graph topology
  const vertices = [
    { id: 1, x: 20, y: 20, degree: 4 },
    { id: 2, x: 80, y: 20, degree: 4 },
    { id: 3, x: 80, y: 80, degree: 4 },
    { id: 4, x: 20, y: 80, degree: 4 },
    { id: 5, x: 50, y: 50, degree: 4 }
  ]
  const edges = [
    { u: 1, v: 5 }, { u: 2, v: 5 }, { u: 3, v: 5 }, { u: 4, v: 5 },
    { u: 1, v: 2 }, { u: 2, v: 3 }, { u: 3, v: 4 }, { u: 4, v: 1 }
  ]

  if (isMandala) {
    vertices.push({ id: 6, x: 50, y: 20, degree: 2 })
    vertices.push({ id: 7, x: 80, y: 50, degree: 2 })
    vertices.push({ id: 8, x: 50, y: 80, degree: 2 })
    vertices.push({ id: 9, x: 20, y: 50, degree: 2 })
    edges.push({ u: 6, v: 2 }, { u: 7, v: 3 }, { u: 8, v: 4 }, { u: 9, v: 1 })
  }

  const num_vertices = vertices.length
  const num_edges = edges.length
  const degree_sequence = vertices.map(v => v.degree).sort((a,b) => b-a)

  return {
    pattern_type: isSikku ? 'Sikku' : isMandala ? 'Mandala' : 'Pulli',
    confidence: isSikku ? 96.3 : isMandala ? 98.2 : 92.5,
    complexity_level: isSikku ? 'Advanced' : 'Intermediate',
    explanation: isSikku
      ? 'An elegant single-stroke Sikku pattern exhibiting classic four-fold symmetry. The graph contains only vertices of degree 4, conforming to the sacred Eulerian circuit requirements of traditional temple doorstep decorations.'
      : 'A highly structured dihedral D8 concentric mandala. Represents mathematical cycles and radial projections historically recorded on threshold gateways.',
    reconstruction_svg: `<svg viewBox="0 0 100 100" width="220" height="220" style="background:#f8f8f6; border-radius:8px; border:1px solid #e8e6e0;">
      <circle cx="50" cy="50" r="40" fill="none" stroke="#6c5ce7" stroke-width="1.5" />
      <rect x="25" y="25" width="50" height="50" fill="none" stroke="#00b894" stroke-width="1.2" transform="rotate(45, 50, 50)" />
      <rect x="25" y="25" width="50" height="50" fill="none" stroke="#6c5ce7" stroke-width="1.2" />
      <circle cx="50" cy="50" r="2" fill="#1a1a1a" />
      <circle cx="25" cy="25" r="1.5" fill="#666660" /><circle cx="75" cy="25" r="1.5" fill="#666660" />
      <circle cx="25" cy="75" r="1.5" fill="#666660" /><circle cx="75" cy="75" r="1.5" fill="#666660" />
    </svg>`,
    motifs: isSikku ? ['Lotus Star', 'Knot Loop', 'Thamarai Motif'] : ['Mandala Ring', 'Concentric Frame', 'Sun Ray'],
    issues_detected: [],
    suggestions: [
      'Center coordinates are slightly offset. Try normalising drawing anchors.',
      'Slight edge erosion detected at boundaries. Recommended threshold: 128.'
    ],
    quality_scores: {
      line_continuity: 98,
      grid_regularity: 94,
      symmetry_precision: 95
    },
    dot_grid: {
      detected: true,
      rows: isMandala ? 11 : 9,
      columns: isMandala ? 11 : 9,
      detected_count: isMandala ? 121 : 81,
      regularity_score: 97.4,
      reconstruction_accuracy: 95.8,
      avg_spacing_x: 32.4,
      avg_spacing_y: 32.4
    },
    graph: {
      vertices,
      edges,
      num_vertices,
      num_edges,
      is_connected: true,
      degree_sequence
    },
    eulerian: {
      one_stroke_property: isSikku ? 'Circuit' : 'Path',
      num_odd_vertices: isSikku ? 0 : 2,
      start_vertex: 1,
      end_vertex: isSikku ? 1 : 2,
      is_eulerian_circuit: isSikku,
      is_eulerian_path: !isSikku,
      eulerian_precision: isSikku ? 100 : 96.5
    },
    symmetry: {
      symmetry_group: isMandala ? 'D8' : 'D4',
      rotation_order: isMandala ? 8 : 4,
      has_reflection: true,
      symmetry_score: isMandala ? 98.2 : 94.6,
      rotation_scores: {
        2: 0.99,
        3: isMandala ? 0.88 : 0.12,
        4: 0.95,
        6: isMandala ? 0.91 : 0.08,
        8: isMandala ? 0.97 : 0.05
      },
      reflection_scores: {
        'vertical_axis': 0.97,
        'horizontal_axis': 0.96,
        'diagonal_main': 0.94,
        'diagonal_secondary': 0.92
      },
      fft_dominant_frequency: isMandala ? '8x grid spectrum peak' : '4x grid spectrum peak'
    },
    complexity: {
      difficulty_label: isSikku ? 'Advanced' : 'Intermediate',
      difficulty_score: isSikku ? 88.5 : 68.2,
      alpha: 0.4,
      beta: 0.35,
      gamma: 0.25,
      L_total: isSikku ? 2450 : 1580,
      N_turns: isSikku ? 48 : 24,
      D_max: isMandala ? 15 : 11,
      raw_score: isSikku ? 78.4 : 54.2
    },
    genome: {
      genome_string: isSikku ? 'KGM.11.SIK.D4.E1-L9A3-C42S' : 'KGM.09.PUL.D4.E0-M12R-S98C',
      components: {
        symmetry_token: isMandala ? 'SYM_D8_C8' : 'SYM_D4_C4',
        euler_token: isSikku ? 'EULER_CIR_1' : 'EULER_PATH_1',
        complexity_token: isSikku ? 'COMPLEX_ADV' : 'COMPLEX_INT'
      },
      path_hash: '8b5cf66366f106b6d4ec4899fdfbf75c',
      similarity_key: 'SIM_924_TNJ_14',
      lsystem_seed: isSikku ? 'X -> F[-X][+X]F' : 'X -> F+X-F'
    },
    crossing_number: isSikku ? 36 : 12,
    tutorial_steps: isSikku ? [
      { step: 1, title: 'Core Matrix Setup', instruction: 'Draw an 11x11 square dot grid on a clean threshold floor surface.', difficulty: 'Beginner', estimated_time: '1 min', stroke_paths: ['M 50 15 L 85 50 L 50 85 L 15 50 Z'] },
      { step: 2, title: 'Horizontal Weave Wave', instruction: 'Gently glide the rice powder line between the first two rows of dot lattices.', difficulty: 'Intermediate', estimated_time: '2 mins', stroke_paths: ['M 50 15 L 85 50 L 50 85 L 15 50 Z', 'M 30 30 Q 50 10 70 30 Q 90 50 70 70 Q 50 90 30 70 Z'] },
      { step: 3, title: 'Symmetric Petal Closures', instruction: 'Wrap the loops back to their starting nodes, locking the topological Euler circuit.', difficulty: 'Advanced', estimated_time: '3 mins', stroke_paths: ['M 50 15 L 85 50 L 50 85 L 15 50 Z', 'M 30 30 Q 50 10 70 30 Q 90 50 70 70 Q 50 90 30 70 Z', 'M 50 35 A 15 15 0 1 1 50 65 A 15 15 0 1 1 50 35'] }
    ] : [
      { step: 1, title: 'Establish Centroid Circle', instruction: 'Locate the exact center of the drawing grid and draw a clean circle.', difficulty: 'Beginner', estimated_time: '1 min', stroke_paths: ['M 50 35 A 15 15 0 1 1 50 65 A 15 15 0 1 1 50 35'] },
      { step: 2, title: 'Concentric Boundary Grid', instruction: 'Draw standard square boundary frames encompassing the central ring.', difficulty: 'Intermediate', estimated_time: '1.5 mins', stroke_paths: ['M 50 35 A 15 15 0 1 1 50 65 A 15 15 0 1 1 50 35', 'M 20 20 L 80 20 L 80 80 L 20 80 Z'] }
    ]
  }
}

export const useStore = create((set, get) => ({
  // --- AUTH STATE ---
  user: (() => {
    try {
      const u = localStorage.getItem('kolam_user')
      return u ? JSON.parse(u) : null
    } catch {
      return null
    }
  })(),
  token: localStorage.getItem('kolam_token') || null,
  authError: null,

  login: async (email, password) => {
    set({ authError: null })
    // Simple mock logic matching required SaaS details
    if (!email || !password) {
      set({ authError: 'Please provide both email and password' })
      return false
    }

    const mockName = email.split('@')[0].replace(/[^a-zA-Z]/g, ' ')
    const userSession = {
      email,
      name: mockName.charAt(0).toUpperCase() + mockName.slice(1) || 'Scholar',
      loggedInAt: new Date().toISOString()
    }
    const mockToken = 'mock_jwt_token_kolam_' + Math.random().toString(36).substr(2, 9)

    localStorage.setItem('kolam_user', JSON.stringify(userSession))
    localStorage.setItem('kolam_token', mockToken)
    set({ user: userSession, token: mockToken })
    
    // Dispatch global event for backwards compatibility
    window.dispatchEvent(new Event('authChange'))
    return true
  },

  signup: async (email, password, name) => {
    set({ authError: null })
    if (!email || !password || !name) {
      set({ authError: 'Please fill in all signup fields' })
      return false
    }

    const userSession = {
      email,
      name: name,
      loggedInAt: new Date().toISOString()
    }
    const mockToken = 'mock_jwt_token_kolam_' + Math.random().toString(36).substr(2, 9)

    localStorage.setItem('kolam_user', JSON.stringify(userSession))
    localStorage.setItem('kolam_token', mockToken)
    set({ user: userSession, token: mockToken })

    window.dispatchEvent(new Event('authChange'))
    return true
  },

  logout: () => {
    localStorage.removeItem('kolam_user')
    localStorage.removeItem('kolam_token')
    set({ user: null, token: null, authError: null })
    window.dispatchEvent(new Event('authChange'))
  },

  // --- STUDIO & ANALYSIS WORKSPACE ---
  activeImage: null,
  activeImageName: '',
  activeImageSize: '',
  analysisResults: null,
  isAnalyzing: false,
  offlineSandbox: false,
  analysisError: null,

  setWorkspaceImage: (url, name = 'uploaded_pattern.png', size = '1.5 MB') => {
    set({
      activeImage: url,
      activeImageName: name,
      activeImageSize: size,
      analysisResults: null,
      analysisError: null
    })
  },

  runFullAnalysis: async (url, name) => {
    set({ isAnalyzing: true, analysisError: null })
    const targetUrl = url || get().activeImage
    const targetName = name || get().activeImageName || 'uploaded_pattern.png'

    if (!targetUrl) {
      set({ isAnalyzing: false, analysisError: 'No active pattern loaded.' })
      return
    }

    try {
      // Connect to local python server if active
      const res = await fetch('http://localhost:5000/api/math-analysis', {
        method: 'POST',
        body: JSON.stringify({ image_url: targetUrl }),
        headers: { 'Content-Type': 'application/json' }
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Server error')
      
      set({
        analysisResults: json.data,
        isAnalyzing: false,
        offlineSandbox: false
      })
    } catch (err) {
      console.warn("Backend server not running. Activating mathematical sandbox simulator...", err)
      
      // Simulate artificial delay for visual feedback
      await new Promise(resolve => setTimeout(resolve, 1400))
      
      const mockResults = generateSimulatedAnalysis(targetName)
      set({
        analysisResults: mockResults,
        isAnalyzing: false,
        offlineSandbox: true
      })
    }
  },

  resetWorkspace: () => {
    set({
      activeImage: null,
      activeImageName: '',
      activeImageSize: '',
      analysisResults: null,
      analysisError: null,
      offlineSandbox: false
    })
  },

  // --- PATTERN GENERATOR STATE ---
  generatorParams: {
    gridSize: 5,
    styleType: 'Padi',
    symmetry: 4,
    complexity: 'Medium',
    strokeColor: '#6c5ce7',
    strokeWidth: 1.5,
    showDots: true
  },

  updateGeneratorParams: (updates) => {
    set((state) => ({
      generatorParams: {
        ...state.generatorParams,
        ...updates
      }
    }))
  }
}))
