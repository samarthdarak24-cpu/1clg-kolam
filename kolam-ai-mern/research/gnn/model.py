"""
Graph Neural Network Intelligence Engine for Kolam Pattern Analysis
Implements GNN and GAT for structural understanding of kolam patterns
"""

import torch
import torch.nn as nn
import torch.nn.functional as F
from torch_geometric.nn import GCNConv, GATConv, global_mean_pool
from torch_geometric.data import Data, Batch
import networkx as nx
import numpy as np
from typing import Dict, List, Tuple, Optional

class KolamGNN(nn.Module):
    """
    Graph Convolutional Network for Kolam Pattern Embedding
    Learns structural representations of kolam graphs
    """
    def __init__(self, input_dim=3, hidden_dim=64, output_dim=128, num_layers=3):
        super(KolamGNN, self).__init__()
        
        self.convs = nn.ModuleList()
        self.convs.append(GCNConv(input_dim, hidden_dim))
        
        for _ in range(num_layers - 2):
            self.convs.append(GCNConv(hidden_dim, hidden_dim))
        
        self.convs.append(GCNConv(hidden_dim, output_dim))
        
        self.batch_norms = nn.ModuleList([
            nn.BatchNorm1d(hidden_dim) for _ in range(num_layers - 1)
        ])
        self.batch_norms.append(nn.BatchNorm1d(output_dim))
        
    def forward(self, x, edge_index, batch=None):
        """
        Forward pass through GNN
        Args:
            x: Node features [num_nodes, input_dim]
            edge_index: Edge connectivity [2, num_edges]
            batch: Batch assignment vector [num_nodes]
        Returns:
            Graph embedding [batch_size, output_dim]
        """
        for i, conv in enumerate(self.convs[:-1]):
            x = conv(x, edge_index)
            x = self.batch_norms[i](x)
            x = F.relu(x)
            x = F.dropout(x, p=0.2, training=self.training)
        
        x = self.convs[-1](x, edge_index)
        x = self.batch_norms[-1](x)
        
        # Global pooling
        if batch is None:
            return x.mean(dim=0, keepdim=True)
        return global_mean_pool(x, batch)


class KolamGAT(nn.Module):
    """
    Graph Attention Network for Kolam Pattern Analysis
    Uses attention mechanism to focus on important structural features
    """
    def __init__(self, input_dim=3, hidden_dim=64, output_dim=128, num_layers=3, heads=4):
        super(KolamGAT, self).__init__()
        
        self.convs = nn.ModuleList()
        self.convs.append(GATConv(input_dim, hidden_dim, heads=heads, dropout=0.2))
        
        for _ in range(num_layers - 2):
            self.convs.append(GATConv(hidden_dim * heads, hidden_dim, heads=heads, dropout=0.2))
        
        self.convs.append(GATConv(hidden_dim * heads, output_dim, heads=1, concat=False, dropout=0.2))
        
    def forward(self, x, edge_index, batch=None, return_attention=False):
        """
        Forward pass with optional attention weights
        """
        attention_weights = []
        
        for i, conv in enumerate(self.convs):
            if return_attention:
                x, (edge_idx, attn) = conv(x, edge_index, return_attention_weights=True)
                attention_weights.append((edge_idx, attn))
            else:
                x = conv(x, edge_index)
            
            if i < len(self.convs) - 1:
                x = F.elu(x)
        
        if batch is None:
            graph_embedding = x.mean(dim=0, keepdim=True)
        else:
            graph_embedding = global_mean_pool(x, batch)
        
        if return_attention:
            return graph_embedding, attention_weights
        return graph_embedding


class GNNIntelligenceEngine:
    """
    Main intelligence engine for graph-based kolam analysis
    """
    def __init__(self, device='cpu'):
        self.device = torch.device(device)
        self.gnn_model = KolamGNN().to(self.device)
        self.gat_model = KolamGAT().to(self.device)
        self.gnn_model.eval()
        self.gat_model.eval()
        
    def kolam_to_graph_data(self, kolam_obj: Dict) -> Data:
        """
        Convert Universal Kolam Object to PyTorch Geometric Data
        """
        graph = kolam_obj.get('graph', {})
        nodes = graph.get('nodes', [])
        edges = graph.get('edges', [])
        
        if not nodes or not edges:
            raise ValueError("Kolam object must contain graph with nodes and edges")
        
        # Node features: [x, y, degree]
        node_features = []
        for node in nodes:
            x = node.get('x', 0) / 1000.0  # Normalize
            y = node.get('y', 0) / 1000.0
            degree = node.get('degree', 0) / 10.0
            node_features.append([x, y, degree])
        
        x = torch.tensor(node_features, dtype=torch.float)
        
        # Edge index
        edge_list = []
        for edge in edges:
            source = edge.get('source', 0)
            target = edge.get('target', 0)
            edge_list.append([source, target])
            edge_list.append([target, source])  # Undirected
        
        edge_index = torch.tensor(edge_list, dtype=torch.long).t().contiguous()
        
        return Data(x=x, edge_index=edge_index)
    
    def compute_graph_embedding(self, kolam_obj: Dict, use_attention=True) -> Dict:
        """
        Compute graph embedding and structural features
        """
        try:
            data = self.kolam_to_graph_data(kolam_obj).to(self.device)
            
            with torch.no_grad():
                if use_attention:
                    embedding, attention_weights = self.gat_model(
                        data.x, data.edge_index, return_attention=True
                    )
                else:
                    embedding = self.gnn_model(data.x, data.edge_index)
                    attention_weights = None
            
            # Compute structural complexity
            complexity = self._compute_structural_complexity(data)
            
            # Cluster nodes based on embeddings
            clusters = self._cluster_nodes(data, embedding)
            
            return {
                'graphEmbedding': embedding.cpu().numpy().tolist(),
                'structuralComplexity': float(complexity),
                'symmetryClusters': clusters,
                'attentionWeights': self._format_attention(attention_weights) if attention_weights else None,
                'embeddingDim': embedding.shape[1]
            }
            
        except Exception as e:
            return {
                'error': str(e),
                'graphEmbedding': None,
                'structuralComplexity': 0.0
            }
    
    def _compute_structural_complexity(self, data: Data) -> float:
        """
        Compute structural complexity score based on graph properties
        """
        num_nodes = data.x.shape[0]
        num_edges = data.edge_index.shape[1] // 2  # Undirected
        
        # Density
        max_edges = num_nodes * (num_nodes - 1) / 2
        density = num_edges / max_edges if max_edges > 0 else 0
        
        # Degree variance
        degrees = torch.zeros(num_nodes)
        for i in range(data.edge_index.shape[1]):
            degrees[data.edge_index[0, i]] += 1
        degree_variance = degrees.var().item()
        
        # Complexity score
        complexity = (density * 0.4 + 
                     min(degree_variance / 10.0, 1.0) * 0.3 + 
                     min(num_nodes / 100.0, 1.0) * 0.3)
        
        return complexity
    
    def _cluster_nodes(self, data: Data, embedding: torch.Tensor) -> List[List[int]]:
        """
        Cluster nodes based on structural similarity
        """
        from sklearn.cluster import KMeans
        
        num_nodes = data.x.shape[0]
        n_clusters = min(5, max(2, num_nodes // 10))
        
        # Use node features for clustering
        features = data.x.cpu().numpy()
        
        if num_nodes < n_clusters:
            return [[i] for i in range(num_nodes)]
        
        kmeans = KMeans(n_clusters=n_clusters, random_state=42)
        labels = kmeans.fit_predict(features)
        
        clusters = [[] for _ in range(n_clusters)]
        for node_id, label in enumerate(labels):
            clusters[label].append(int(node_id))
        
        return [c for c in clusters if c]  # Remove empty clusters
    
    def _format_attention(self, attention_weights: List) -> List[Dict]:
        """
        Format attention weights for visualization
        """
        if not attention_weights:
            return []
        
        formatted = []
        for layer_idx, (edge_index, attn) in enumerate(attention_weights):
            layer_attn = {
                'layer': layer_idx,
                'edges': edge_index.cpu().numpy().tolist(),
                'weights': attn.cpu().numpy().tolist()
            }
            formatted.append(layer_attn)
        
        return formatted
    
    def predict_missing_connections(self, kolam_obj: Dict, threshold=0.5) -> List[Tuple[int, int, float]]:
        """
        Predict missing edges in the graph using link prediction
        """
        data = self.kolam_to_graph_data(kolam_obj).to(self.device)
        
        with torch.no_grad():
            node_embeddings = self.gnn_model(data.x, data.edge_index)
        
        # Compute similarity between all node pairs
        num_nodes = node_embeddings.shape[0]
        predictions = []
        
        existing_edges = set()
        for i in range(data.edge_index.shape[1]):
            src = data.edge_index[0, i].item()
            tgt = data.edge_index[1, i].item()
            existing_edges.add((min(src, tgt), max(src, tgt)))
        
        for i in range(num_nodes):
            for j in range(i + 1, num_nodes):
                if (i, j) not in existing_edges:
                    # Cosine similarity
                    sim = F.cosine_similarity(
                        node_embeddings[i].unsqueeze(0),
                        node_embeddings[j].unsqueeze(0)
                    ).item()
                    
                    if sim > threshold:
                        predictions.append((i, j, float(sim)))
        
        # Sort by confidence
        predictions.sort(key=lambda x: x[2], reverse=True)
        return predictions[:10]  # Top 10 predictions
    
    def compute_graph_similarity(self, kolam1: Dict, kolam2: Dict) -> float:
        """
        Compute structural similarity between two kolam patterns
        """
        try:
            data1 = self.kolam_to_graph_data(kolam1).to(self.device)
            data2 = self.kolam_to_graph_data(kolam2).to(self.device)
            
            with torch.no_grad():
                emb1 = self.gnn_model(data1.x, data1.edge_index)
                emb2 = self.gnn_model(data2.x, data2.edge_index)
            
            similarity = F.cosine_similarity(emb1, emb2).item()
            return float(similarity)
            
        except Exception as e:
            print(f"Error computing similarity: {e}")
            return 0.0


def analyze_kolam_graph(kolam_obj: Dict, device='cpu') -> Dict:
    """
    Main function to analyze kolam using GNN intelligence
    """
    engine = GNNIntelligenceEngine(device=device)
    
    # Compute embedding and features
    result = engine.compute_graph_embedding(kolam_obj, use_attention=True)
    
    # Predict missing connections
    missing_connections = engine.predict_missing_connections(kolam_obj)
    result['missingConnectionsPrediction'] = [
        {'source': src, 'target': tgt, 'confidence': conf}
        for src, tgt, conf in missing_connections
    ]
    
    # Add graph statistics
    graph = kolam_obj.get('graph', {})
    result['graphStatistics'] = {
        'nodeCount': len(graph.get('nodes', [])),
        'edgeCount': len(graph.get('edges', [])),
        'density': graph.get('stats', {}).get('density', 0),
        'avgDegree': graph.get('stats', {}).get('avgDegree', 0)
    }
    
    return result


if __name__ == '__main__':
    # Test with sample data
    sample_kolam = {
        'graph': {
            'nodes': [
                {'id': 0, 'x': 100, 'y': 100, 'degree': 2},
                {'id': 1, 'x': 200, 'y': 100, 'degree': 3},
                {'id': 2, 'x': 150, 'y': 200, 'degree': 2},
                {'id': 3, 'x': 250, 'y': 200, 'degree': 3}
            ],
            'edges': [
                {'source': 0, 'target': 1},
                {'source': 1, 'target': 2},
                {'source': 2, 'target': 3},
                {'source': 3, 'target': 1}
            ]
        }
    }
    
    result = analyze_kolam_graph(sample_kolam)
    print("GNN Analysis Result:")
    print(f"Structural Complexity: {result['structuralComplexity']:.3f}")
    print(f"Embedding Dimension: {result['embeddingDim']}")
    print(f"Number of Clusters: {len(result['symmetryClusters'])}")
