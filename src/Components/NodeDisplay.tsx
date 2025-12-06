import React from "react";

// ONE FILE: JsonVisualizer component
// Tailwind-based JSON → nested boxes visualizer.
// Usage:
//   <JsonVisualizer />                // uses built-in demo data
//   <JsonVisualizer data={yourJson} /> // your own JSON

// ----- Types -----

type JsonValue = string | number | boolean | null | JsonObject | JsonArray;
type JsonObject = { [key: string]: JsonValue };
type JsonArray = JsonValue[];

interface JsonVisualizerProps {
    data?: JsonObject;
    title?: string;
}

// ----- Helpers -----

const isObject = (value: unknown): value is JsonObject =>
    typeof value === "object" && value !== null && !Array.isArray(value);

const isPrimitive = (
    value: unknown
): value is string | number | boolean | null =>
    value === null ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean";

// ----- Demo JSON so you SEE something by default -----

const demoData: JsonObject = {
    name: "Shubhdeep",
    lastName: "Das",
    salary: 1200000,
    pressure: {
        work: 7,
        family: 5,
        academic: 9,
    },
    hobbies: ["coding", "music", "travel"],
    projects: [
        {
            name: "Interview Bot",
            stack: ["React", "FastAPI"],
        },
        {
            name: "Medical Symptom Graph",
            stack: ["Python", "NLP"],
        },
    ],
};

// ----- Root component -----

const JsonVisualizer: React.FC<JsonVisualizerProps> = ({
                                                           data = demoData,
                                                           title = "root",
                                                       }) => {
    console.log("JsonVisualizer rendered with data:", data);

    return (
        <div className="w-full h-full min-h-screen bg-slate-950 text-slate-50 p-4 sm:p-6 overflow-auto">
            <h1 className="text-lg font-semibold mb-4 text-slate-100">
                JSON Visualizer
            </h1>
            <JsonBox data={data} title={title} />
        </div>
    );
};

// ----- Box for each JSON object -----

interface JsonBoxProps {
    data: JsonObject;
    title?: string;
}

const JsonBox: React.FC<JsonBoxProps> = ({ data, title = "root" }) => {
    const entries = Object.entries(data ?? {});

    return (
        <div className="border border-slate-700 rounded-2xl p-4 mb-4 bg-slate-900/70 shadow-sm shadow-slate-900/60">
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-700">
        <span className="font-semibold text-sm tracking-wide text-slate-100">
          {title}
        </span>
                <span className="text-[10px] uppercase tracking-wide text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">
          object
        </span>
            </div>

            <div className="flex flex-col gap-1.5">
                {entries.map(([key, value]) => {
                    // 1. Primitive → simple row
                    if (isPrimitive(value)) {
                        return (
                            <div key={key} className="flex gap-2 text-xs sm:text-sm">
                                <div className="font-medium min-w-[90px] text-sky-300">
                                    {key}:
                                </div>
                                <div className="flex-1 break-words text-slate-100">
                                    {String(value)}
                                    <span className="ml-1 text-[10px] text-slate-500">
                    ({value === null ? "null" : typeof value})
                  </span>
                                </div>
                            </div>
                        );
                    }

                    // 2. Array → go to JsonArrayView
                    if (Array.isArray(value)) {
                        return (
                            <div key={key} className="flex gap-2 text-xs sm:text-sm mt-1">
                                <div className="font-medium min-w-[90px] text-sky-300">
                                    {key}:
                                </div>
                                <div className="flex-1">
                                    <JsonArrayView keyName={key} array={value} />
                                </div>
                            </div>
                        );
                    }

                    // 3. Nested object → nested JsonBox
                    if (isObject(value)) {
                        return (
                            <div key={key} className="mt-2">
                                <JsonBox data={value as JsonObject} title={key} />
                            </div>
                        );
                    }

                    return null;
                })}
            </div>
        </div>
    );
};

// ----- Array renderer -----

interface JsonArrayViewProps {
    keyName: string;
    array: JsonArray;
}

const JsonArrayView: React.FC<JsonArrayViewProps> = ({ keyName, array }) => {
    if (array.length === 0) {
        return <span className="text-xs text-slate-500">[]</span>;
    }

    const allPrimitives = array.every((item) => isPrimitive(item));
    const allObjects = array.every((item) => isObject(item));

    // Case 1: array of primitives
    if (allPrimitives) {
        return (
            <div className="pl-3 border-l border-dashed border-slate-700 space-y-0.5">
                {array.map((value, idx) => (
                    <div key={idx} className="flex gap-2 text-xs sm:text-sm">
                        <div className="text-slate-400 min-w-[40px]">[{idx}]</div>
                        <div className="text-slate-100 break-words">{String(value)}</div>
                    </div>
                ))}
            </div>
        );
    }

    // Case 2: array of objects
    if (allObjects) {
        return (
            <div className="pl-3 border-l border-dashed border-slate-700 space-y-2">
                {array.map((obj, idx) => (
                    <div key={idx}>
                        <div className="text-[11px] text-slate-400 mb-1">
                            {keyName}[{idx}]
                        </div>
                        <JsonBox data={obj as JsonObject} title={`${keyName}[${idx}]`} />
                    </div>
                ))}
            </div>
        );
    }

    // Mixed mad array → fallback
    return (
        <pre className="text-[11px] bg-slate-950/80 rounded-lg p-2 overflow-x-auto text-slate-200">
      {JSON.stringify(array, null, 2)}
    </pre>
    );
};

export default JsonVisualizer;
