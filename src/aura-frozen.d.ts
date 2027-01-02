// Type boundary for the unchanged standalone evaluator, also imported by Metro.
declare module '*aura/src/domain.js' {
 export type ScoreComponents={deadline:number;taskPriority:number;goalPriority:number;checkpoint:number;shortTask:number;focusGoal:number;preferredGoal:number};
 export type EngineTask={id:string;goalId:string;title:string;nextStep:string;minutes:number;energy:number;priority:number;deadline:number|null;dependencies:string[];obstacle:string;checkpoint:string;deferUntil:number|null;done:boolean};
 export type EngineState={goals:{id:string;priority:number}[];tasks:EngineTask[];commitments:{start:number;end:number}[];memory:[];context:{until:number;energy:number};active:null};
 export type EngineSuggestion={taskId:string;title:string;taskTitle:string;minutes:number;score:number;scoreComponents:ScoreComponents;reasons:string[]};
 export function evaluate(state:EngineState,now:number):{availableMinutes:number;suggestion:EngineSuggestion|null;emptyReason:string|null;eligibility:{open:number;eligible:number;excluded:Record<string,number>}};
}
