// DATABASE_URL selects the persistent production runtime. Never silently fall
// back to ephemeral SQLite when a Render deployment is misconfigured.
if(process.env.DATABASE_URL?.trim()){
 await import('./postgres.mjs');
}else if(process.env.RENDER==='true' && !process.env.DATA_DIR){
 throw new Error('Set DATABASE_URL for PostgreSQL or DATA_DIR to a mounted persistent disk before starting on Render.');
}else{
 await import('./sqlite.mjs');
}
