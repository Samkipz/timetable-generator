const { Pool } = require("pg");
require("dotenv/config");

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function verifySchema() {
  const client = await pool.connect();

  try {
    console.log("Checking database schema...\n");

    // Check if subjects table exists
    const subjectsCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'subjects'
      );
    `);
    console.log(`✅ Subjects table exists: ${subjectsCheck.rows[0].exists}`);

    // Check if teacher_subjects table exists
    const teacherSubjectsCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'teacher_subjects'
      );
    `);
    console.log(`✅ Teacher_subjects table exists: ${teacherSubjectsCheck.rows[0].exists}`);

    // Check if teachers.subjects column is nullable
    const teachersColumnCheck = await client.query(`
      SELECT is_nullable 
      FROM information_schema.columns 
      WHERE table_schema = 'public' 
      AND table_name = 'teachers' 
      AND column_name = 'subjects';
    `);
    if (teachersColumnCheck.rows.length > 0) {
      console.log(`✅ Teachers.subjects column is nullable: ${teachersColumnCheck.rows[0].is_nullable === 'YES'}`);
    }

    // Check subjects table structure
    const subjectsStructure = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_schema = 'public'
      AND table_name = 'subjects'
      ORDER BY ordinal_position;
    `);
    console.log("\n📋 Subjects table structure:");
    subjectsStructure.rows.forEach(col => {
      console.log(`   - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable === 'YES'})`);
    });

    // Check teacher_subjects table structure
    const teacherSubjectsStructure = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_schema = 'public'
      AND table_name = 'teacher_subjects'
      ORDER BY ordinal_position;
    `);
    console.log("\n📋 Teacher_subjects table structure:");
    teacherSubjectsStructure.rows.forEach(col => {
      console.log(`   - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable === 'YES'})`);
    });

    // Check foreign keys
    const foreignKeys = await client.query(`
      SELECT
        tc.table_name, 
        kcu.column_name, 
        ccu.table_name AS foreign_table_name,
        ccu.column_name AS foreign_column_name 
      FROM information_schema.table_constraints AS tc 
      JOIN information_schema.key_column_usage AS kcu
        ON tc.constraint_name = kcu.constraint_name
        AND tc.table_schema = kcu.table_schema
      JOIN information_schema.constraint_column_usage AS ccu
        ON ccu.constraint_name = tc.constraint_name
        AND ccu.table_schema = tc.table_schema
      WHERE tc.constraint_type = 'FOREIGN KEY' 
        AND tc.table_schema = 'public'
        AND (tc.table_name = 'subjects' OR tc.table_name = 'teacher_subjects');
    `);
    console.log("\n🔗 Foreign keys:");
    foreignKeys.rows.forEach(fk => {
      console.log(`   - ${fk.table_name}.${fk.column_name} → ${fk.foreign_table_name}.${fk.foreign_column_name}`);
    });

    console.log("\n✅ Schema verification complete!");
  } catch (error) {
    console.error("❌ Verification failed:", error.message);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

verifySchema()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error("Error:", error.message);
    process.exit(1);
  });

