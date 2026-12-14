import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../../', import.meta.url);

async function source(path) {
    return readFile(new URL(path, root), 'utf8');
}

test('relational schema migrations are not skipped on Vercel startup', async () => {
    const program = await source('Program.cs');
    const startupStart = program.indexOf('using (var scope = app.Services.CreateScope())');
    const startupEnd = program.indexOf('app.Run();', startupStart);

    assert.notEqual(startupStart, -1);
    assert.notEqual(startupEnd, -1);

    const startup = program.slice(startupStart, startupEnd);
    // Strip only the exact diagnostic statements, not arbitrary control flow.
    const withoutBreadcrumbs = startup.replace(/^\s*app\.Logger\.LogInformation\("DentalClinic startup phase=migration-(?:start|complete) elapsedMs=\{ElapsedMs\}", startupClock\.ElapsedMilliseconds\);\s*$/gm, '');
    assert.match(withoutBreadcrumbs, /if\s*\(db\.Database\.IsRelational\(\)\)\s*\{?\s*await\s+db\.Database\.MigrateAsync\(\);?\s*\}?/);
    const migrationStart = startup.indexOf('phase=migration-start');
    const migrationCall = startup.indexOf('await db.Database.MigrateAsync()');
    const migrationComplete = startup.indexOf('phase=migration-complete');
    assert.ok(migrationStart >= 0 && migrationStart < migrationCall && migrationCall < migrationComplete);
    assert.doesNotMatch(startup, /!isVercel\s*&&\s*db\.Database\.IsRelational\(\)/);

    // Seeding must remain after migrations so seed queries never run against an
    // older schema during a fresh container/cold start.
    assert.ok(startup.indexOf('MigrateAsync') < startup.indexOf('DbSeeder'));
});
