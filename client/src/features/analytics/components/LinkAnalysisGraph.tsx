import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LinkEdge, LinkNode, LinkNodeType } from '../types/analytics.types.ts';
import { Badge } from '../../../shared/components/ui/Badge.tsx';

interface LinkAnalysisGraphProps {
  nodes: LinkNode[];
  edges: LinkEdge[];
}

const NODE_STYLES: Record<
  LinkNodeType,
  { fill: string; stroke: string; badge: 'blue' | 'red' | 'orange' | 'darkBlue'; label: string }
> = {
  CASO: {
    fill: '#5087F7',
    stroke: '#120B8F',
    badge: 'blue',
    label: 'Expediente / Caso',
  },
  SOSPECHOSO: {
    fill: '#E11D48',
    stroke: '#881337',
    badge: 'red',
    label: 'Sospechoso',
  },
  ZONA: {
    fill: '#120B8F',
    stroke: '#5087F7',
    badge: 'darkBlue',
    label: 'Zona / Foco',
  },
  MODUS_OPERANDI: {
    fill: '#F59E0B',
    stroke: '#B45309',
    badge: 'orange',
    label: 'Modus Operandi',
  },
};

export const LinkAnalysisGraph: React.FC<LinkAnalysisGraphProps> = ({ nodes, edges }) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(nodes[4]?.id || nodes[0]?.id || '');

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  const connectedEdges = useMemo(() => {
    return edges.filter((e) => e.source === selectedNodeId || e.target === selectedNodeId);
  }, [edges, selectedNodeId]);

  const connectedNodeIds = useMemo(() => {
    const set = new Set<string>([selectedNodeId]);
    connectedEdges.forEach((e) => {
      set.add(e.source);
      set.add(e.target);
    });
    return set;
  }, [connectedEdges, selectedNodeId]);

  const selectedNode = nodeMap.get(selectedNodeId) || null;

  return (
    <div className="bg-white border border-[#BDC7D7]/70 rounded-3xl p-6 shadow-sm space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#BDC7D7]/50 pb-4">
        <div>
          <h2 className="text-sm font-black text-[#120B8F]">
            Red de Vínculos Criminales y Correlación de Patrones
          </h2>
          <p className="text-[11px] text-[#120B8F]/65 mt-0.5">
            Conexiones interactivas entre expedientes, sospechosos, zonas críticas y modus operandi
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(NODE_STYLES) as LinkNodeType[]).map((type) => (
            <span
              key={type}
              className="inline-flex items-center space-x-1.5 text-[10px] font-bold text-[#120B8F]/80 bg-[#F8FAFC] px-2.5 py-1 rounded-lg border border-[#BDC7D7]/60"
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: NODE_STYLES[type].fill }}
              />
              <span>{NODE_STYLES[type].label}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* GRAFO INTERACTIVO SVG */}
        <div className="lg:col-span-8 bg-[#F8FAFC] border border-[#BDC7D7]/70 rounded-2xl p-3 overflow-hidden">
          <svg
            viewBox="0 0 820 480"
            className="w-full h-auto max-h-[420px] select-none"
            role="img"
            aria-label="Red interactiva de vínculos entre casos y sospechosos"
          >
            {/* CONEXIONES / ARISTAS */}
            {edges.map((edge) => {
              const source = nodeMap.get(edge.source);
              const target = nodeMap.get(edge.target);
              if (!source || !target) return null;

              const isHighlighted =
                edge.source === selectedNodeId || edge.target === selectedNodeId;
              const midX = (source.x + target.x) / 2;
              const midY = (source.y + target.y) / 2;

              return (
                <g key={edge.id}>
                  <line
                    x1={source.x}
                    y1={source.y}
                    x2={target.x}
                    y2={target.y}
                    stroke={isHighlighted ? '#5087F7' : '#BDC7D7'}
                    strokeWidth={isHighlighted ? 3 : 1.5}
                    strokeDasharray={edge.strength < 0.8 ? '5 4' : undefined}
                    opacity={isHighlighted ? 1 : 0.55}
                  />
                  {isHighlighted && (
                    <g>
                      <rect
                        x={midX - 64}
                        y={midY - 10}
                        width={128}
                        height={20}
                        rx={8}
                        fill="#FFFFFF"
                        stroke="#5087F7"
                        strokeWidth="1"
                      />
                      <text
                        x={midX}
                        y={midY + 3.5}
                        textAnchor="middle"
                        className="fill-[#120B8F] font-bold"
                        style={{ fontSize: '9.5px' }}
                      >
                        {edge.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* NODOS INTERACTIVOS */}
            {nodes.map((node) => {
              const style = NODE_STYLES[node.type];
              const isSelected = node.id === selectedNodeId;
              const isConnected = connectedNodeIds.has(node.id);

              return (
                <g
                  key={node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                  className="cursor-pointer transition-opacity"
                  opacity={isConnected ? 1 : 0.35}
                >
                  {isSelected && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={30}
                      fill={style.fill}
                      opacity={0.18}
                    />
                  )}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isSelected ? 22 : 18}
                    fill={style.fill}
                    stroke={isSelected ? '#120B8F' : '#FFFFFF'}
                    strokeWidth={isSelected ? 3.5 : 2.5}
                  />
                  <text
                    x={node.x}
                    y={node.y + 3.5}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    style={{ fontSize: '9px', fontWeight: 800 }}
                  >
                    {node.type === 'CASO'
                      ? 'CASO'
                      : node.type === 'SOSPECHOSO'
                      ? 'SOSP'
                      : node.type === 'ZONA'
                      ? 'ZONA'
                      : 'M.O.'}
                  </text>

                  {/* ETIQUETA DEL NODO */}
                  <rect
                    x={node.x - 68}
                    y={node.y + 24}
                    width={136}
                    height={22}
                    rx={8}
                    fill="#FFFFFF"
                    fillOpacity="0.92"
                    stroke={isSelected ? '#5087F7' : '#BDC7D7'}
                    strokeWidth={isSelected ? 1.5 : 1}
                  />
                  <text
                    x={node.x}
                    y={node.y + 38.5}
                    textAnchor="middle"
                    className="fill-[#120B8F] font-bold"
                    style={{ fontSize: '10px' }}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* PANEL DE INSPECCIÓN DE VÍNCULOS DEL NODO */}
        <div className="lg:col-span-4 bg-[#F8FAFC] border border-[#BDC7D7]/70 rounded-2xl p-5 space-y-4">
          {selectedNode ? (
            <>
              <div className="border-b border-[#BDC7D7]/50 pb-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={NODE_STYLES[selectedNode.type].badge}>
                    {NODE_STYLES[selectedNode.type].label}
                  </Badge>
                  {selectedNode.riskScore !== undefined && (
                    <span className="text-[11px] font-black text-rose-600">
                      Riesgo {selectedNode.riskScore}%
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-black text-[#120B8F]">{selectedNode.label}</h3>
                <p className="text-[11px] text-[#120B8F]/70">{selectedNode.sublabel}</p>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#120B8F]/55 block">
                  Conexiones Detectadas ({connectedEdges.length})
                </span>
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {connectedEdges.map((edge) => {
                    const otherId = edge.source === selectedNode.id ? edge.target : edge.source;
                    const otherNode = nodeMap.get(otherId);
                    if (!otherNode) return null;

                    return (
                      <button
                        key={edge.id}
                        type="button"
                        onClick={() => setSelectedNodeId(otherNode.id)}
                        className="w-full text-left bg-white border border-[#BDC7D7]/60 hover:border-[#5087F7] rounded-xl p-3 transition-colors cursor-pointer space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-black text-[#120B8F] truncate">
                            {otherNode.label}
                          </span>
                          <span className="text-[10px] font-bold text-[#5087F7] shrink-0">
                            {Math.round(edge.strength * 100)}%
                          </span>
                        </div>
                        <span className="text-[11px] text-[#120B8F]/70 block">{edge.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedNode.caseNumber && (
                <Link
                  to={`/cases/${selectedNode.caseNumber}`}
                  className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-xl bg-[#5087F7] hover:bg-[#3f76e5] text-white text-xs font-bold transition-colors"
                >
                  Ir al Caso {selectedNode.caseNumber} &rarr;
                </Link>
              )}
            </>
          ) : (
            <p className="text-xs text-[#120B8F]/60 text-center py-8">
              Haga clic en un nodo del grafo para analizar sus vínculos criminales.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default LinkAnalysisGraph;
