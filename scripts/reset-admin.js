#!/usr/bin/env node
const readline = require("readline");
const crypto = require("crypto");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

async function promptInput(promptText, hidden = false) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    if (hidden && process.stdin.isTTY) {
      process.stdout.write(promptText);
      let input = "";
      const onData = (char) => {
        const c = char.toString();
        if (c === "\n" || c === "\r" || c === "\u0004") {
          process.stdin.removeListener("data", onData);
          process.stdout.write("\n");
          rl.close();
          resolve(input);
        } else if (c === "\u0008" || c === "\x7f") {
          if (input.length > 0) {
            input = input.slice(0, -1);
            process.stdout.write("\b \b");
          }
        } else {
          input += c;
          process.stdout.write("*");
        }
      };
      process.stdin.setRawMode(true);
      process.stdin.resume();
      process.stdin.on("data", onData);
    } else {
      rl.question(promptText, (answer) => {
        rl.close();
        resolve(answer.trim());
      });
    }
  });
}

async function main() {
  try {
    const args = process.argv.slice(2);
    let username = args[0];
    let password = args[1];

    console.log("\n==============================================");
    console.log("   Floodline Admin Password Reset Utility");
    console.log("==============================================\n");

    const existingUsers = await prisma.adminUser.findMany({
      select: { username: true, updatedAt: true },
      orderBy: { createdAt: "asc" },
    });

    if (existingUsers.length > 0) {
      console.log("Existing Admin Accounts found in database:");
      existingUsers.forEach((u, i) => {
        console.log(`  [${i + 1}] ${u.username} (last updated: ${u.updatedAt.toISOString()})`);
      });
      console.log("");
    } else {
      console.log("No admin accounts exist in the database yet. This script will create one.\n");
    }

    if (!username) {
      const defaultUser = existingUsers.length > 0 ? existingUsers[0].username : "admin";
      const inputUser = await promptInput(`Enter username to reset [default: ${defaultUser}]: `);
      username = inputUser || defaultUser;
    }

    username = username.trim().toLowerCase();

    if (!username || username.length < 3) {
      console.error("\n❌ Error: Username must be at least 3 characters long.");
      process.exit(1);
    }

    if (!password) {
      password = await promptInput(`Enter new password for '${username}' (min 8 chars): `, true);
      const confirm = await promptInput(`Confirm new password: `, true);

      if (password !== confirm) {
        console.error("\n❌ Error: Passwords do not match.");
        process.exit(1);
      }
    }

    if (!password || password.length < 8) {
      console.error("\n❌ Error: Password must be at least 8 characters long.");
      process.exit(1);
    }

    const passwordHash = hashPassword(password);

    // Upsert admin user
    const updated = await prisma.adminUser.upsert({
      where: { username },
      update: {
        passwordHash,
        updatedAt: new Date(),
      },
      create: {
        username,
        passwordHash,
      },
    });

    console.log("\n✅ Success: Password for admin '" + updated.username + "' has been successfully updated!");
    console.log("You can now log in at: http://localhost:3000/login\n");
  } catch (err) {
    console.error("\n❌ Failed to reset password:", err.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
