import JsonMindMapFlow from "./Components/JsonMindMapFlow.tsx";

const person = {
  "rootId": "person_root",
  "nodes": {
    "person_root": {
      "id": "person_root",
      "title": "Person",
      "details": {
        "description": "Root node representing a single person in the system.",
        "entity_type": "person",
        "tags": ["root", "person", "overview"]
      },
      "metrics": {
        "age": {
          "type": "number",
          "value": 29,
          "unit": "years",
          "range_boundaries": [18, 25, 35, 50, 70],
          "range_labels": ["teen", "young_adult", "adult", "mid_life", "senior"]
        },
        "salary": {
          "type": "number",
          "value": 850000,
          "unit": "INR/year",
          "range_boundaries": [300000, 600000, 1200000, 2000000],
          "range_labels": ["low", "mid", "high", "very_high"]
        }
      },
      "linkUrl": null,
      "childrenIds": ["pressure_node", "wellbeing_node", "work_env_node"],
      "connections": [
        {
          "targetId": "work_env_node",
          "type": "context",
          "label": "Works in this environment"
        },
        {
          "targetId": "wellbeing_node",
          "type": "impacts",
          "label": "Overall wellbeing is influenced by this person’s lifestyle"
        }
      ],
      "moreConnections": ["health_node"],
      "nextId": "pressure_node"
    },

    "pressure_node": {
      "id": "pressure_node",
      "title": "Overall Pressure",
      "details": {
        "description": "Aggregated pressure experienced by the person.",
        "category": "mental_state"
      },
      "metrics": {
        "overall_pressure_index": {
          "type": "number",
          "value": 6.8,
          "unit": "score_0_to_10",
          "range_boundaries": [2, 4, 7, 9],
          "range_labels": ["very_low", "low", "mid", "high"]
        }
      },
      "linkUrl": "https://example.com/docs/pressure-explainer",
      "childrenIds": ["work_pressure_node", "family_pressure_node", "academic_pressure_node"],
      "connections": [
        {
          "targetId": "wellbeing_node",
          "type": "negatively_impacts",
          "label": "High pressure reduces wellbeing"
        }
      ],
      "moreConnections": ["health_node", "work_env_node"],
      "nextId": "work_pressure_node"
    },

    "work_pressure_node": {
      "id": "work_pressure_node",
      "title": "Work Pressure",
      "details": {
        "description": "Pressure due to workload, deadlines, and office culture.",
        "category": "pressure_dimension"
      },
      "metrics": {
        "work_pressure_score": {
          "type": "number",
          "value": 7.2,
          "unit": "score_0_to_10",
          "range_boundaries": [3, 5, 7, 9],
          "range_labels": ["low", "moderate", "high", "very_high"]
        }
      },
      "linkUrl": "https://example.com/work-balance-tips",
      "childrenIds": [],
      "connections": [
        {
          "targetId": "work_env_node",
          "type": "influenced_by",
          "label": "Depends on work environment"
        }
      ],
      "moreConnections": ["wellbeing_node"],
      "nextId": "family_pressure_node"
    },

    "family_pressure_node": {
      "id": "family_pressure_node",
      "title": "Family Pressure",
      "details": {
        "description": "Pressure coming from family expectations and responsibilities.",
        "category": "pressure_dimension"
      },
      "metrics": {
        "family_pressure_score": {
          "type": "number",
          "value": 4.5,
          "unit": "score_0_to_10",
          "range_boundaries": [2, 4, 7, 9],
          "range_labels": ["very_low", "low", "mid", "high"]
        }
      },
      "linkUrl": null,
      "childrenIds": [],
      "connections": [
        {
          "targetId": "wellbeing_node",
          "type": "mixed_effect",
          "label": "Family can be both support and stress"
        }
      ],
      "moreConnections": ["health_node"],
      "nextId": "academic_pressure_node"
    },

    "academic_pressure_node": {
      "id": "academic_pressure_node",
      "title": "Academic Pressure",
      "details": {
        "description": "Pressure related to exams, upskilling, and learning expectations.",
        "category": "pressure_dimension"
      },
      "metrics": {
        "academic_pressure_score": {
          "type": "number",
          "value": 2.1,
          "unit": "score_0_to_10",
          "range_boundaries": [2, 4, 7, 9],
          "range_labels": ["very_low", "low", "mid", "high"]
        }
      },
      "linkUrl": "https://example.com/learning-plans",
      "childrenIds": [],
      "connections": [
        {
          "targetId": "wellbeing_node",
          "type": "impacts",
          "label": "May affect sleep and stress"
        }
      ],
      "moreConnections": ["work_env_node"],
      "nextId": "wellbeing_node"
    },

    "wellbeing_node": {
      "id": "wellbeing_node",
      "title": "Overall Wellbeing",
      "details": {
        "description": "High-level wellbeing summary combining physical and mental indicators.",
        "category": "summary"
      },
      "metrics": {
        "happiness_index": {
          "type": "number",
          "value": 6.2,
          "unit": "score_0_to_10",
          "range_boundaries": [3, 5, 7, 9],
          "range_labels": ["low", "okay", "good", "excellent"]
        },
        "stress_level": {
          "type": "number",
          "value": 5.5,
          "unit": "score_0_to_10",
          "range_boundaries": [2, 4, 7, 9],
          "range_labels": ["very_low", "low", "mid", "high"]
        }
      },
      "linkUrl": null,
      "childrenIds": ["health_node"],
      "connections": [
        {
          "targetId": "health_node",
          "type": "derived_from",
          "label": "Wellbeing reflects overall health metrics"
        }
      ],
      "moreConnections": ["pressure_node", "work_env_node"],
      "nextId": "work_env_node"
    },

    "health_node": {
      "id": "health_node",
      "title": "Physical Health",
      "details": {
        "description": "Physical health indicators for the person.",
        "category": "health"
      },
      "metrics": {
        "bmi": {
          "type": "number",
          "value": 23.4,
          "unit": "kg/m^2",
          "range_boundaries": [18.5, 24.9, 29.9, 35],
          "range_labels": ["normal", "overweight", "obese", "severely_obese"]
        },
        "sleep_hours": {
          "type": "number",
          "value": 6.8,
          "unit": "hours_per_day",
          "range_boundaries": [5, 7, 9],
          "range_labels": ["low", "optimal", "high"]
        }
      },
      "linkUrl": "https://example.com/health-dashboard",
      "childrenIds": [],
      "connections": [
        {
          "targetId": "person_root",
          "type": "belongs_to",
          "label": "Health data belongs to this person"
        }
      ],
      "moreConnections": ["pressure_node", "family_pressure_node"],
      "nextId": null
    },

    "work_env_node": {
      "id": "work_env_node",
      "title": "Work Environment",
      "details": {
        "description": "Context about where and how the person works.",
        "category": "environment"
      },
      "metrics": {
        "noise_level": {
          "type": "number",
          "value": 65,
          "unit": "dB",
          "range_boundaries": [40, 60, 75, 90],
          "range_labels": ["quiet", "moderate", "noisy", "very_noisy"]
        },
        "meeting_hours_per_day": {
          "type": "number",
          "value": 3.5,
          "unit": "hours_per_day",
          "range_boundaries": [1, 3, 5, 7],
          "range_labels": ["low", "normal", "high", "extreme"]
        }
      },
      "linkUrl": "https://example.com/company/workplace-policy",
      "childrenIds": [],
      "connections": [
        {
          "targetId": "work_pressure_node",
          "type": "drives",
          "label": "Work environment drives work pressure"
        }
      ],
      "moreConnections": ["pressure_node", "wellbeing_node"],
      "nextId": "health_node"
    }
  }
}


function App() {
    return (
        <div className="w-full h-full">
            <JsonMindMapFlow data={person} title="person" />
        </div>
    );
}

export default App;
