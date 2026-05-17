# KOLAM AI STUDIO - RESEARCH-GRADE ARCHITECTURE

## System Overview
Transform Kolam AI Studio into a next-generation computational heritage platform combining:
- Graph Neural Networks
- Cultural AI
- Explainable AI
- Restoration Engine
- Shape Grammar
- Vector Search
- Euler Optimization
- Creativity Control
- Dataset Studio
- Multiplayer Collaboration

## Architecture Principles

### Single Upload Universal Pipeline
- User uploads ONE image
- All research modules consume the Universal Kolam Object
- No additional uploads required
- Real-time synchronization across all workspaces

### Universal Kolam Object Structure
```javascript
{
  // Core Identity
  _id, name, imageUrl, processedImageUrl,
  
  // Classification
  category, confidence, difficulty,
  
  // Graph Structure
  graph: {
    nodes: [], edges: [], adjacencyMatrix: [],
    stats: { nodeCount, edgeCount, density, avgDegree },
    euler: { hasPath, hasCycle, oddVertices, path: [] }
  },
  
  // Geometry
  contours: [], vectors: [], svgData: {},
  dotGrid: { rows, cols, spacing, detected },
  
  // Analysis
  analysisData: { complexityScore, symmetryScore, neuralFit },
  colorPalette: [],
  
  // NEW: Research Extensions
  gnnEmbedding: { graphEmbedding, structuralComplexity, clusters },
  culturalMetadata: { region, festival, symbolism, authenticity },
  xaiData: { attentionMaps, reasoning, confidence },
  restoration: { restoredImage, reconstructedVectors },
  procedural: { lSystem, recursiveStructure, growthAnimation },
  vectorSearch: { embedding, similarPatterns, clusters },
  eulerOptimization: { optimalPath, penLiftCount, efficiency },
  creativityParams: { level, symmetryWeight, randomness }
}
```

## Module Integration Flow

```
UPLOAD IMAGE
    ↓
PREPROCESSING (existing)
    ↓
UNIVERSAL KOLAM OBJECT CREATED
    ↓
┌─────────────────────────────────────────┐
│  PARALLEL RESEARCH MODULE EXECUTION     │
├─────────────────────────────────────────┤
│ 1. GNN Intelligence Engine              │
│ 2. Cultural Authenticity AI              │
│ 3. Explainable AI System                 │
│ 4. Restoration Engine                    │
│ 5. Shape Grammar Engine                  │
│ 6. Vector Embedding Search               │
│ 7. Euler Optimization                    │
│ 8. Creativity Control                    │
│ 9. Dataset Studio                        │
│ 10. Multiplayer Collaboration            │
└─────────────────────────────────────────┘
    ↓
ENHANCED UNIVERSAL KOLAM OBJECT
    ↓
REDUX GLOBAL STATE UPDATE
    ↓
ALL WORKSPACES AUTO-SYNC
```

## Technology Stack

### Backend (Python)
- **GNN**: PyTorch Geometric, DGL, NetworkX
- **AI Models**: Stable Diffusion, ControlNet, SAM, Grounding DINO
- **Vector DB**: FAISS, ChromaDB
- **Graph Processing**: NetworkX, igraph
- **Computer Vision**: OpenCV, scikit-image

### Backend (Node.js)
- **API**: Express.js
- **Database**: MongoDB
- **Real-time**: Socket.IO, WebRTC
- **File Processing**: Multer, Sharp

### Frontend (React)
- **State**: Redux Toolkit, Zustand
- **3D/Viz**: Three.js, React Three Fiber, D3.js
- **Animation**: Framer Motion, GSAP
- **UI**: Tailwind CSS, Material Icons

## Implementation Strategy

### Phase 1: Backend Infrastructure (Days 1-3)
1. Create Python microservices for each research module
2. Set up FastAPI endpoints
3. Integrate with existing Node.js backend
4. Create MongoDB schemas for research data

### Phase 2: Core Research Modules (Days 4-7)
1. GNN Intelligence Engine
2. Cultural Authenticity AI
3. Explainable AI System
4. Restoration Engine

### Phase 3: Advanced Features (Days 8-10)
1. Shape Grammar Engine
2. Vector Embedding Search
3. Euler Optimization
4. Creativity Control

### Phase 4: Collaborative Features (Days 11-12)
1. Dataset Studio
2. Multiplayer Collaboration

### Phase 5: Frontend Integration (Days 13-15)
1. Create research workspaces
2. Build cinematic visualizations
3. Integrate real-time updates
4. Polish UX/UI

## File Structure

```
kolam-ai-mern/
├── research/                    # NEW: Research modules
│   ├── gnn/                     # Graph Neural Networks
│   │   ├── model.py
│   │   ├── training.py
│   │   └── inference.py
│   ├── cultural/                # Cultural AI
│   │   ├── classifier.py
│   │   ├── symbolism.py
│   │   └── regions.json
│   ├── xai/                     # Explainable AI
│   │   ├── gradcam.py
│   │   ├── attention.py
│   │   └── explanations.py
│   ├── restoration/             # Restoration Engine
│   │   ├── inpainting.py
│   │   ├── completion.py
│   │   └── models/
│   ├── procedural/              # Shape Grammar
│   │   ├── lsystem.py
│   │   ├── grammar.py
│   │   └── generator.py
│   ├── vector_search/           # Vector Search
│   │   ├── embeddings.py
│   │   ├── faiss_index.py
│   │   └── similarity.py
│   ├── euler/                   # Euler Optimization
│   │   ├── optimizer.py
│   │   ├── traversal.py
│   │   └── animation.py
│   ├── creativity/              # Creativity Control
│   │   ├── controller.py
│   │   └── params.py
│   ├── dataset/                 # Dataset Studio
│   │   ├── scraper.py
│   │   ├── annotator.py
│   │   └── augmentation.py
│   └── collaboration/           # Multiplayer
│       ├── rooms.py
│       ├── sync.py
│       └── crdt.py
├── research_api/                # FastAPI microservices
│   ├── main.py
│   ├── routers/
│   └── requirements.txt
├── client/src/
│   ├── pages/
│   │   ├── GNNWorkspace.jsx
│   │   ├── CulturalExplorer.jsx
│   │   ├── XAIPanel.jsx
│   │   ├── RestorationStudio.jsx
│   │   ├── ProceduralGenerator.jsx
│   │   ├── VectorSearch.jsx
│   │   ├── EulerOptimizer.jsx
│   │   ├── CreativityLab.jsx
│   │   ├── DatasetStudio.jsx
│   │   └── CollaborativeCanvas.jsx
│   └── components/
│       ├── GraphVisualizer3D.jsx
│       ├── CulturalMap.jsx
│       ├── AttentionHeatmap.jsx
│       ├── RestorationSlider.jsx
│       ├── ProceduralAnimation.jsx
│       ├── SimilarityExplorer.jsx
│       ├── EulerPathAnimator.jsx
│       ├── CreativitySlider.jsx
│       ├── AnnotationWorkspace.jsx
│       └── MultiplayerCanvas.jsx
└── models/
    └── ResearchPattern.js       # Extended schema
```

## Success Metrics

### Research Quality
- Publishable algorithms
- Novel contributions to computational heritage
- Mathematical rigor
- Cultural authenticity

### User Experience
- Single upload workflow maintained
- Real-time responsiveness
- Cinematic visualizations
- Intuitive interfaces

### Technical Excellence
- Modular architecture
- Scalable infrastructure
- Efficient processing
- Robust error handling

## Next Steps
1. Install Python dependencies
2. Create FastAPI microservice
3. Implement GNN module
4. Build frontend workspace
5. Integrate with existing pipeline
