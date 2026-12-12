process.env.TZ='UTC';
const files=['foundation','domain','repository','secure','aura','design','schedule-layout','archive','lifecycle','journeys','capture-draft','contextual-day','living','scheduling','participation','reconstruction','schema6','jsx-text'];
for(const file of files)await import('./'+file+'.test.mjs');
await import('./pitch.test.mjs');

await import('./deadline-reminders.test.mjs');
