# Academic Research Guide & Architectural Overview: Kolam AI

This document serves as a comprehensive technical guide and research paper foundation for the **Kolam AI** platform. It details the system architecture, mathematical formulations, computer vision pipelines, and graph-theoretic analyses implemented within the codebase.

---

## 1. Academic Publication Ideas

To publish work based on this project, consider the following target titles and fields:

* **Computer Vision & Digital Humanities:**
  * *“KolamAI: A Computer Vision and Topological Framework for the Digitization and Preservation of Traditional South Indian Loop Art”*
* **Computational Geometry & Graph Theory:**
  * *“Sikku Loops as Eulerian Circuits: Algorithmic Verification and Representation of Dot-Grid Lattices”*
* **Formal Language Theory & Syntactic Pattern Recognition:**
  * *“The Kolam Genome: Encoding Ethnomathematical Artworks into Formal Grammars and Syntactic DNA”*

---

## 2. System Architecture

The project is structured as a decoupled, full-stack web application designed for high-performance computer vision tasks:

```mermaid
graph TD
    User[Client Browser] <-->|HTTP/WS| WebApp[React MERN Frontend]
    WebApp <-->|JSON / File Uploads| API[FastAPI Backend Server]
    API -->|CV Pipeline| Preprocess[AI Preprocessing]
    Preprocess -->|Centroid Analysis| DotGrid[Dot Grid Extractor]
    DotGrid -->|Spline/Path Tracing| PatternDetect[Pattern & Stroke Tracker]
    PatternDetect -->|NetworkX Graph| GraphAnalysis[Topological Graph Analyser]
    GraphAnalysis -->|Eulerian Audit| OneStroke[One-Stroke Validator]
    GraphAnalysis -->|DNA Mapping| Genome[Kolam Genome Synthesizer]
    API <-->|SQL transactions| DB[(SQLite Database)]
```

### Main Technologies:
* **Backend:** FastAPI (Python 3.10+), OpenCV (headless), NumPy, SciPy, NetworkX (for graph-theoretic analysis).
* **Frontend:** React.js, Zustand (global state store), React Dropzone (file upload handlers), Tailwind CSS & Vanilla CSS (custom glassmorphism UI).
* **Databases:** MongoDB (pattern archives storage) & SQLite (`kolam_ai.db` for transactional caching).

---

## 3. Mathematical & Computational Modules

Here is a breakdown of the Python modules found in the `backend/` directory, detailing the mathematical algorithms they implement:

### A. Image Preprocessing (`ai_preprocessing.py`)
* **Objective:** Clean user-uploaded photographs (dealing with uneven lighting, chalk dust, and perspective skew) and extract thin binary skeleton paths.
* **Key Algorithms:**
  * **Adaptive Gaussian Thresholding:** Computes threshold values for local pixel neighborhoods to handle shadow and lighting gradients:
    $$T(x,y) = \text{mean}(I_{local}) - C$$
  * **Morphological Thinning (Zhang-Suen Skeletization):** Reduces curves to 1-pixel-wide topological lines while preserving endpoint connectivity.
  * **Gaussian Blur & Bilateral Filtering:** Removes high-frequency noise while preserving sharp boundaries of chalk drawings.

### B. Dot Grid Extraction & Reconstruction (`ai_dot_grid.py`)
* **Objective:** Detect the grid of dots (known as *Pullis*) around which Sikku and Padi Kolams are drawn.
* **Key Algorithms:**
  * **Blob & Centroid Detection:** Identifies candidate dot coordinates $(x_i, y_i)$ using contour analysis and circularity checks:
    $$\text{Circularity} = \frac{4\pi \cdot \text{Area}}{\text{Perimeter}^2} \approx 1.0$$
  * **Coordinate Clustering (K-Means/Tolerance matching):** Clusters dots into horizontal rows and vertical columns:
    $$f(y_i) \in Y_{clusters}, \quad f(x_i) \in X_{clusters}$$
  * **Lattice Estimation & Missing Dot Reconstruction:** Predicts the bounding grid dimensions (e.g., $9 \times 9$, $15 \times 15$). If some dots are hidden or poorly drawn, the system interpolates missing grid nodes using linear spacing.

### C. Topological Graph Construction (`ai_graph_analysis.py`)
* **Objective:** Build a discrete mathematical representation of the Kolam curves.
* **Key Algorithms:**
  * **Graph Generation:** Maps intersection points (junctions) to graph vertices $V$ and tracing lines to graph edges $E$, generating a NetworkX graph object $G(V,E)$.
  * **Adjacency & Connectivity Matrix Representation:** Builds representations of the grid intersections.
  * **Bridge Edge Identification:** Finds critical paths whose removal increases the number of connected components:
    $$\text{Bridge}(u,v) \implies G(V, E \setminus \{(u,v)\}) \text{ has more components than } G$$
  * **Spring Layout Embeddings:** Employs Fruchterman-Reingold force-directed algorithms to visualize the structural topology of the grid.

### D. Eulerian One-Stroke Analysis (`ai_one_stroke.py`)
* **Objective:** Determine if the Kolam can be drawn in a single continuous stroke without lifting the chalk or backtracking.
* **Key Algorithms:**
  * **Eulerian Circuit Validation:** Checks if the graph is fully connected and if every vertex has an even degree:
    $$\forall v \in V, \quad \text{deg}(v) \pmod 2 = 0$$
  * **Eulerian Path Validation:** Checks if exactly two vertices have an odd degree (representing start and end points of a continuous, non-closed trace):
    $$|\{v \in V \mid \text{deg}(v) \pmod 2 \neq 0\}| = 2$$
  * **Stroke Score Metric:** Evaluates the continuous trace complexity based on the ratio of Eulerian sub-loops to crossings.

### E. Symmetry & Group Theory Classification (`ai_symmetry.py`)
* **Objective:** Mappings of mathematical symmetry groups found in traditional designs.
* **Key Algorithms:**
  * **Cyclic ($C_n$) & Dihedral ($D_n$) Group Classifications:** Identifies reflectional and rotational symmetries.
  * **2D Fast Fourier Transform (FFT) Analysis:** Evaluates symmetry in the frequency domain.
  * **Rotation Correlation Function:** Rotates the binary image representation by angle $\theta$ and computes Pearson correlation coefficient against the base image:
    $$\rho(\theta) = \frac{\text{Cov}(I, I_{\theta})}{\sigma_I \sigma_{I_{\theta}}}$$
    Peak correlations at $\theta = 90^\circ, 180^\circ$ indicate $C_4$ rotational symmetry.

### F. Complexity & Difficulty Quantification (`ai_complexity.py`)
* **Objective:** Quantify the drawing difficulty for tutoring interfaces.
* **Key Metrics:**
  * **Crossing Number ($Cr(G)$):** Counts line-on-line intersections.
  * **Loop Count & Nesting Depth:** Counts independent loop components using cycle spaces.
  * **Density Factor:** The ratio of drawn edges to available lattice points:
    $$\text{Density} = \frac{|E|}{|V_{lattice}|}$$

### G. Formal Grammar & The Kolam Genome (`ai_genome.py`)
* **Objective:** Encode the drawing commands into a syntax string.
* **Key Concepts:**
  * **Syntactic Encoding (L-Systems / Array Grammars):** Represents loop and crossing sequences as strings of characters (e.g., `L` for loop left, `R` for loop right, `C` for crossing).
  * **Genome ID:** Hashing the syntactic representation string to produce a unique identifier representing the structural DNA of the pattern.

### H. Chalk Guide & Stroke Ordering (`ai_chalk_guide.py`)
* **Objective:** Generate step-by-step drawing instructions for educational purposes.
* **Key Algorithms:**
  * **Sequence Tracing:** Determines drawing order by traversing the graph using Eulerian pathing heuristics.
  * **Vector Path Export:** Converts raster paths to standard SVG drawing operations (`M`, `C`, `L`).

---

## 4. Setup, Installation & Verification

To verify or run diagnostics on this architecture, complete the following setup:

### Running the Python Backend:
1. Navigate to the root directory.
2. Initialize and activate the virtual environment:
   ```powershell
   enva\Scripts\activate
   ```
3. Run the FastAPI development server:
   ```bash
   python backend/main.py
   ```
4. Access the Swagger documentation at **[http://localhost:8000/docs](http://localhost:8000/docs)**.

### Running the React Frontend:
1. Navigate to `kolam-ai-mern/`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the client:
   ```bash
   npm run dev
   ```
4. View the dashboard at **[http://localhost:3000](http://localhost:3000)**.
