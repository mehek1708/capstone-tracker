const navigation={student:['Overview','My hours','Calendar','Achievements','Settings'],supervisor:['Overview','Student records','Missing submissions','Reminders','Semesters']};
export function workspaceViews(role){return navigation[role]||[]}
export function canPerform(role,action){return role==='supervisor'?['correct','export','configure'].includes(action):role==='student'?['log','profile'].includes(action):false}
