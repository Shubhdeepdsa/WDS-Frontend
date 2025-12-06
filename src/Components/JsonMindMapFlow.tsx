import React, { useEffect, useMemo } from "react";
import {
    Background,
    Controls,
    Handle,
    MarkerType,
    MiniMap,
    Position,
    ReactFlow,
    useNodesState,
    type Edge,
    type Node,
    type NodeProps,
    type NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import dagre from "@dagrejs/dagre";

interface MindMapMetric {
    type?: string;
    value?: string | number;
    unit?: string;
    range_boundaries?: Array<number>;
    range_labels?: Array<string>;
}

interface MindMapConnection {
    targetId: string;
    type?: string;
    label?: string;
}

interface MindMapNode {
    id: string;
    title: string;
    details?: Record<string, unknown>;
    metrics?: Record<string, MindMapMetric>;
    linkUrl?: string | null;
    childrenIds?: string[];
    connections?: MindMapConnection[];
    moreConnections?: string[];
    nextId?: string | null;
}

interface MindMapData {
    rootId: string;
    nodes: Record<string, MindMapNode>;
}

interface JsonMindMapFlowProps {
    data?: MindMapData;
    title?: string;
}

interface FlowNodeData extends Record<string, unknown> {
    title: string;
    description?: string;
    category?: string;
    tags: string[];
    metrics: Array<{ name: string; value: string; unit?: string }>;
    linkUrl?: string | null;
}

interface TreeNode {
    id: string;
    data: MindMapNode;
    children: TreeNode[];
}

interface LayoutPosition {
    x: number;
    y: number;
}

type PastelNodeType = Node<FlowNodeData, "pastel">;

interface AutoLayoutOptions {
    direction?: "TB" | "BT" | "LR" | "RL";
    nodeSeparation?: number;
    rankSeparation?: number;
}

function useAutoLayout<NodeType extends Node>(
    nodes: NodeType[],
    edges: Edge[],
    options: AutoLayoutOptions = {}
): { nodes: NodeType[]; edges: Edge[] } {
    const {
        direction = "TB",
        nodeSeparation = 200,
        rankSeparation = 240,
    } = options;

    return useMemo(() => {
        if (nodes.length === 0) {
            return { nodes, edges };
        }

        const graph = new dagre.graphlib.Graph();
        graph.setGraph({
            rankdir: direction,
            nodesep: nodeSeparation,
            ranksep: rankSeparation,
            marginx: 32,
            marginy: 32,
        });
        graph.setDefaultEdgeLabel(() => ({}));

        nodes.forEach((node) => {
            const width =
                typeof node.style?.width === "number"
                    ? node.style.width
                    : typeof node.style?.width === "string"
                    ? parseFloat(node.style.width)
                    : 280;
            const height =
                typeof node.style?.height === "number"
                    ? node.style.height
                    : typeof node.style?.height === "string"
                    ? parseFloat(node.style.height)
                    : 200;

            graph.setNode(node.id, { width, height });
        });

        edges.forEach((edge) => {
            graph.setEdge(edge.source, edge.target);
        });

        dagre.layout(graph);

        const layoutedNodes = nodes.map((node) => {
            const dagreNode = graph.node(node.id);
            if (!dagreNode) return node;

            const isHorizontal =
                direction === "LR" || direction === "RL";

            return {
                ...node,
                position: {
                    x: dagreNode.x - dagreNode.width / 2,
                    y: dagreNode.y - dagreNode.height / 2,
                },
                targetPosition: isHorizontal
                    ? Position.Left
                    : Position.Top,
                sourcePosition: isHorizontal
                    ? Position.Right
                    : Position.Bottom,
            };
        });

        return { nodes: layoutedNodes as NodeType[], edges };
    }, [nodes, edges, direction, nodeSeparation, rankSeparation]);
}

const fallbackData: MindMapData = {
    rootId: "persona_root",
    nodes: {
        persona_root: {
            id: "persona_root",
            title: "Persona",
            details: {
                description: "Fallback node to keep the canvas populated.",
                tags: ["sample", "placeholder"],
            },
            metrics: {
                age: { type: "number", value: 28, unit: "yrs" },
            },
            childrenIds: ["pressure", "environment"],
        },
        pressure: {
            id: "pressure",
            title: "Pressure",
            details: {
                description: "Tracks overall pressure contributors.",
                category: "summary",
            },
            metrics: {
                score: { type: "number", value: 6.1, unit: "/10" },
            },
            childrenIds: [],
        },
        environment: {
            id: "environment",
            title: "Environment",
            details: {
                description: "Context around the person's workspace.",
                tags: ["work"],
            },
            metrics: {
                focus: { type: "number", value: 72, unit: "%" },
            },
            childrenIds: [],
        },
    },
};

const PastelNode = ({ data }: NodeProps<PastelNodeType>) => {
    return (
        <div className="relative min-w-[230px] rounded-2xl border border-rose-100 bg-white/95 p-4 text-slate-700 shadow-sm">
            <Handle
                type="target"
                position={Position.Left}
                className="h-3! w-3! bg-rose-200! border-rose-500!"
            />
            <Handle
                type="source"
                position={Position.Right}
                className="h-3! w-3! bg-rose-200! border-rose-500!"
            />
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-rose-400">
                        {data.category ?? "node"}
                    </p>
                    <h3 className="text-base font-semibold text-slate-800">
                        {data.title}
                    </h3>
                </div>
                {data.linkUrl && (
                    <a
                        href={data.linkUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full border border-rose-200 px-2 py-1 text-[10px] font-semibold text-rose-500 transition hover:bg-rose-50"
                    >
                        Link
                    </a>
                )}
            </div>

            {data.description && (
                <p className="mt-2 text-sm text-slate-500">{data.description}</p>
            )}

            {data.metrics.length > 0 && (
                <div className="mt-3 grid gap-2 text-xs">
                    {data.metrics.map((metric) => (
                        <div
                            key={metric.name}
                            className="rounded-xl bg-rose-50/80 px-3 py-2 text-rose-900"
                        >
                            <p className="text-[10px] uppercase tracking-[0.2em] text-rose-400">
                                {metric.name}
                            </p>
                            <p className="text-sm font-semibold text-rose-600">
                                {metric.value}
                                {metric.unit && (
                                    <span className="ml-1 text-xs text-rose-400">
                                        {metric.unit}
                                    </span>
                                )}
                            </p>
                        </div>
                    ))}
                </div>
            )}

            {data.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2 text-[10px] font-semibold uppercase tracking-widest text-rose-400">
                    {data.tags.map((tag) => (
                        <span
                            key={tag}
                            className="rounded-full bg-rose-100/70 px-2 py-1 text-rose-500"
                        >
                            {tag}
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
};

const nodeTypes: NodeTypes = { pastel: PastelNode };

function normalizeRoot(data: MindMapData): string {
    if (data.nodes[data.rootId]) return data.rootId;
    const firstId = Object.keys(data.nodes)[0];
    return firstId ?? "persona_root";
}

function buildHierarchy(
    data: MindMapData
): { root: TreeNode; edges: Array<[string, string]> } {
    const safeRootId = normalizeRoot(data);
    const nodes = data.nodes;
    const edges: Array<[string, string]> = [];
    const visited = new Set<string>([safeRootId]);

    function traverse(nodeId: string): TreeNode {
        const nodeData = nodes[nodeId];
        const treeNode: TreeNode = {
            id: nodeId,
            data: nodeData,
            children: [],
        };

        const childIds = nodeData?.childrenIds ?? [];
        for (const childId of childIds) {
            if (!nodes[childId]) continue;
            edges.push([nodeId, childId]);
            if (visited.has(childId)) {
                treeNode.children.push({
                    id: childId,
                    data: nodes[childId],
                    children: [],
                });
                continue;
            }
            visited.add(childId);
            treeNode.children.push(traverse(childId));
        }

        return treeNode;
    }

    return { root: traverse(safeRootId), edges };
}

function layoutTree(
    root: TreeNode,
    xSpacing = 320,
    ySpacing = 280
): Record<string, LayoutPosition> {
    const positions: Record<string, LayoutPosition> = {};
    let nextRow = 0;

    function dfs(node: TreeNode, depth: number): { minX: number; maxX: number } {
        if (node.children.length === 0) {
            const x = nextRow * xSpacing;
            const y = depth * ySpacing;
            positions[node.id] = { x, y };
            nextRow += 1;
            return { minX: x, maxX: x };
        }

        let minX = Infinity;
        let maxX = -Infinity;

        for (const child of node.children) {
            const range = dfs(child, depth + 1);
            minX = Math.min(minX, range.minX);
            maxX = Math.max(maxX, range.maxX);
        }

        const x = (minX + maxX) / 2;
        const y = depth * ySpacing;
        positions[node.id] = { x, y };

        return { minX, maxX };
    }

    dfs(root, 0);
    return positions;
}

function createFlowNodes(
    data: MindMapData,
    positions: Record<string, LayoutPosition>
): PastelNodeType[] {
    const nodes: PastelNodeType[] = [];

    for (const nodeData of Object.values(data.nodes)) {
        const details = nodeData.details ?? {};
        const descriptionValue = details["description"];
        const categoryValue = details["category"];
        const entityTypeValue = details["entity_type"];
        const tagsValue = details["tags"];

        const description =
            typeof descriptionValue === "string" ? descriptionValue : undefined;
        const category =
            typeof categoryValue === "string"
                ? categoryValue
                : typeof entityTypeValue === "string"
                ? (entityTypeValue as string)
                : undefined;
        const tags = Array.isArray(tagsValue)
            ? (tagsValue as Array<unknown>).map((tag) => String(tag))
            : [];
        const metricsEntries = nodeData.metrics ?? {};
        const metrics = Object.entries(metricsEntries).map(([name, meta]) => ({
            name: name.replace(/_/g, " "),
            value:
                typeof meta.value === "number"
                    ? meta.value.toLocaleString()
                    : meta.value !== undefined && meta.value !== null
                    ? String(meta.value)
                    : "-",
            unit: meta.unit,
        }));

        const position = positions[nodeData.id] ?? { x: 0, y: 0 };

        nodes.push({
            id: nodeData.id,
            position,
            data: {
                title: nodeData.title,
                description,
                category,
                tags,
                metrics,
                linkUrl: nodeData.linkUrl,
            },
            type: "pastel",
            draggable: true,
            selectable: false,
            sourcePosition: Position.Right,
            targetPosition: Position.Left,
        });
    }

    return nodes;
}

function createEdges(
    data: MindMapData,
    hierarchyEdges: Array<[string, string]>
): Edge[] {
    const childEdges: Edge[] = hierarchyEdges.map(([source, target], idx) => {
        const color = "#fb7185";
        return {
            id: `hier-${source}-${target}-${idx}`,
            source,
            target,
            type: "step",
            animated: false,
            style: { stroke: color, strokeWidth: 2.2 },
            markerEnd: { type: MarkerType.ArrowClosed, color },
        };
    });

    const seen = new Set<string>();
    const connectionEdges: Edge[] = [];

    for (const node of Object.values(data.nodes)) {
        for (const [idx, conn] of (node.connections ?? []).entries()) {
            if (!data.nodes[conn.targetId]) continue;
            const key = `conn-${node.id}-${conn.targetId}-${conn.type ?? ""}`;
            if (seen.has(key)) continue;
            seen.add(key);
            const color = "#f472b6";
            connectionEdges.push({
                id: `${key}-${idx}`,
                source: node.id,
                target: conn.targetId,
                type: "bezier",
                animated: true,
                label: conn.label ?? conn.type,
                style: {
                    stroke: color,
                    strokeWidth: 1.5,
                    strokeDasharray: "3 6",
                    strokeLinecap: "round",
                },
                markerEnd: { type: MarkerType.ArrowClosed, color },
                labelBgBorderRadius: 8,
                labelBgPadding: [4, 2],
                labelBgStyle: {
                    fill: "#fff",
                    stroke: "#fecdd3",
                    fillOpacity: 0.9,
                },
                labelStyle: { fontSize: 0, fill: "#be123c" },
            });
        }

        for (const [idx, relatedId] of (node.moreConnections ?? []).entries()) {
            if (!data.nodes[relatedId]) continue;
            const key = `more-${node.id}-${relatedId}`;
            if (seen.has(key)) continue;
            seen.add(key);
            const color = "#c4b5fd";
            connectionEdges.push({
                id: `${key}-${idx}`,
                source: node.id,
                target: relatedId,
                type: "bezier",
                animated: true,
                style: {
                    stroke: color,
                    strokeWidth: 1.5,
                    strokeDasharray: "4 6",
                    strokeLinecap: "round",
                },
                markerEnd: { type: MarkerType.ArrowClosed, color },
            });
        }
    }

    return [...childEdges, ...connectionEdges];
}

const JsonMindMapFlow: React.FC<JsonMindMapFlowProps> = ({
    data = fallbackData,
    title,
}) => {
    const memoized = useMemo(() => {
        const normalized: MindMapData = {
            ...data,
            rootId: normalizeRoot(data),
        };
        const { root, edges } = buildHierarchy(normalized);
        const positions = layoutTree(root);
        const positionedIds = new Set(Object.keys(positions));
        let extraIndex = 0;
        const extraSpacing = 320;
        for (const id of Object.keys(normalized.nodes)) {
            if (positionedIds.has(id)) continue;
            positions[id] = {
                x: (extraIndex + positionedIds.size) * extraSpacing,
                y: 0,
            };
            positionedIds.add(id);
            extraIndex += 1;
        }
        return {
            nodes: createFlowNodes(normalized, positions),
            edges: createEdges(normalized, edges),
        };
    }, [data]);

    const layouted = useAutoLayout(memoized.nodes, memoized.edges, {
        direction: "LR",
        nodeSeparation: 240,
        rankSeparation: 320,
    });

    const [nodes, setNodes, onNodesChange] = useNodesState<PastelNodeType>(
        layouted.nodes
    );

    useEffect(() => {
        setNodes(layouted.nodes);
    }, [layouted.nodes, setNodes]);

    return (
        <div className="w-full min-h-screen bg-linear-to-b from-rose-50 via-white to-amber-50 text-slate-800">
            <div className="flex h-16 items-center justify-between border-b border-rose-100/70 bg-white/75 px-6 backdrop-blur">
                <div>
                    <p className="text-xs uppercase tracking-[0.4em] text-rose-300">Overview</p>
                    <h1 className="text-lg font-semibold text-rose-600">
                        {title ?? data.nodes[data.rootId]?.title ?? "Mind Map"}
                    </h1>
                </div>
                <p className="text-xs text-rose-400">Static pastel view</p>
            </div>

            <div className="w-full" style={{ height: "calc(100vh - 4rem)" }}>
                <ReactFlow<PastelNodeType>
                    nodes={nodes}
                    edges={layouted.edges}
                    nodeTypes={nodeTypes}
                    onNodesChange={onNodesChange}
                    fitView
                    fitViewOptions={{ padding: 0.3 }}
                    proOptions={{ hideAttribution: true }}
                    nodesConnectable={false}
                    elementsSelectable={false}
                    panOnDrag
                    zoomOnScroll
                >
                    <MiniMap
                        className="bg-white/80!"
                        aria-label="minimap"
                        zoomable
                        pannable
                        nodeStrokeColor="#fb7185"
                    />
                    <Controls className="bg-white/80" showFitView showInteractive={false} />
                    <Background color="#fecdd3" gap={20} size={1} />
                </ReactFlow>
            </div>
        </div>
    );
};

export default JsonMindMapFlow;
