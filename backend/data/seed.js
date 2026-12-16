require("dotenv").config({ path: __dirname + "/../.env" });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const Topic = require("../models/Topic");
const Question = require("../models/Question");

const htmlQ = require("./questions/html");
const cssQ = require("./questions/css");
const jsQ = require("./questions/js");
const reactQ = require("./questions/react");
const daaQ = require("./questions/daa");
const javaQ = require("./questions/java");
const madQ = require("./questions/mad");
const blockchainQ = require("./questions/blockchain");
const bigdataQ = require("./questions/bigdata");
const cybersecurityQ = require("./questions/cybersecurity");

const MONGO_URI = process.env.MONGO_URI;

async function seed() {
  const checkOnly = process.argv.includes("--check");
  const questionsOnly = process.argv.includes("--questions-only");
  const adminEmail = !questionsOnly && process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = !questionsOnly && process.env.SEED_ADMIN_PASSWORD;

  const topicData = [
    {
      name: "Big Data",
      description:
        "Big Data Nptel",
      icon: "",
      color: "#06b6d4",
      mode: "nptel",
      image: "/images/subjects/big_data.png",
      position: { x: 300, y: 50 },
      passingScore: 70,
      order: 0,
      prerequisites: [],
    },
    {
      name: "Cyber Security",
      description: "Cyber Security & Cyber Threat Nptel",
      icon: "",
      color: "#ef4444",
      mode: "nptel",
      image: "/images/subjects/cyber.png",
      position: { x: 500, y: 50 },
      passingScore: 70,
      order: 1,
      prerequisites: [],
    },
    {
      name: "HTML Fundamentals",
      description: "Learn the building blocks of the web",
      icon: "",
      color: "#e34c26",
      mode: "viva",
      image: "/images/subjects/html.png",
      position: { x: 100, y: 250 },
      passingScore: 60,
      order: 2,
      prerequisites: [],
    },
    {
      name: "CSS Styling",
      description: "Style and layout web pages beautifully",
      icon: "",
      color: "#264de4",
      mode: "viva",
      image: "/images/subjects/css.png",
      position: { x: 300, y: 250 },
      passingScore: 60,
      order: 3,
      prerequisites: [],
    },
    {
      name: "JavaScript",
      description: "Add interactivity with programming",
      icon: "",
      color: "#f7df1e",
      mode: "viva",
      image: "/images/subjects/js.png",
      position: { x: 500, y: 250 },
      passingScore: 60,
      order: 4,
      prerequisites: [],
    },
    {
      name: "React",
      description: "Learn React fundamentals",
      icon: "",
      color: "#61dafb",
      mode: "viva",
      image: "/images/subjects/react.png",
      position: { x: 700, y: 250 },
      passingScore: 60,
      order: 5,
      prerequisites: [],
    },
    {
      name: "Java",
      description: "Object-oriented programming with Java",
      icon: "",
      color: "#f97316",
      mode: "viva",
      image: "/images/subjects/java.png",
      position: { x: 900, y: 350 },
      passingScore: 70,
      order: 6,
      prerequisites: [],
    },
    {
      name: "DAA (Algorithms)",
      description: "Learn algorithm design",
      icon: "",
      color: "#22c55e",
      mode: "viva",
      image: "/images/subjects/daa.png",
      position: { x: 900, y: 150 },
      passingScore: 70,
      order: 7,
      prerequisites: [],
    },
    {
      name: "Mobile App Development",
      description: "Mobile Application Development Nptel",
      icon: "",
      color: "#8b5cf6",
      mode: "nptel",
      image: "/images/subjects/mad.png",
      position: { x: 1100, y: 250 },
      passingScore: 60,
      order: 8,
      prerequisites: [],
    },
    {
      name: "Blockchain",
      description: "Explore blockchain technology.",
      icon: "",
      color: "#a855f7",
      mode: "viva",
      image: "/images/subjects/blockchain.png",
      position: { x: 1300, y: 250 },
      passingScore: 70,
      order: 9,
      prerequisites: [],
    },
  ];

  const questionGroups = [
    [htmlQ, "HTML Fundamentals"],
    [cssQ, "CSS Styling"],
    [jsQ, "JavaScript"],
    [reactQ, "React"],
    [javaQ, "Java"],
    [daaQ, "DAA (Algorithms)"],
    [madQ, "Mobile App Development"],
    [blockchainQ, "Blockchain"],
    [bigdataQ, "Big Data"],
    [cybersecurityQ, "Cyber Security"],
  ];

  const topicNames = new Set(topicData.map(({ name }) => name));
  const missingTopicNames = questionGroups
    .map(([, topicName]) => topicName)
    .filter((topicName) => !topicNames.has(topicName));

  if (missingTopicNames.length) {
    throw new Error(`Seed references missing topics: ${missingTopicNames.join(", ")}`);
  }

  // Validate the whole bank before writing. Identical prompts can have different options.
  const topics = new Map(topicData.map(data => [data.name, new Topic(data)]));
  const bank = new Map();
  for (const topic of topics.values()) await topic.validate();
  for (const [items, name] of questionGroups) {
    for (const item of items) {
      const question = new Question({ ...item, topicId: topics.get(name)._id });
      await question.validate();
      const { text, options, correctAnswer } = question;
      if (correctAnswer.some(index => index >= options.length)) {
        throw new Error("Answer outside the option range in " + name);
      }
      const key = JSON.stringify([name, text, options]);
      const previous = bank.get(key);
      if (previous && (previous.question.correctAnswer.length !== correctAnswer.length
        || previous.question.correctAnswer.some(i => !correctAnswer.includes(i)))) {
        throw new Error("Conflicting answers in " + name);
      }
      if (!previous) bank.set(key, { name, question });
    }
  }
  if (!bank.size) throw new Error("Empty quiz bank");
  console.info("Validated", bank.size, "distinct questions across", topics.size, "topics");
  if (checkOnly) return;
  if (!MONGO_URI) throw new Error("MONGO_URI is required");
  if ((adminEmail || adminPassword) && (!adminEmail || !adminPassword || adminPassword.length < 16)) {
    throw new Error("Invalid seed admin configuration");
  }
  await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  for (const [name, topic] of topics) {
    const saved = await Topic.findOneAndUpdate({ name },
      { $setOnInsert: topic.toObject() }, { upsert: true, returnDocument: "after", timestamps: false });
    topics.set(name, saved);
  }
  const operations = Array.from(bank.values(), ({ name, question }) => {
    const topicId = topics.get(name)._id;
    const { text, options } = question;
    return { updateOne: {
      filter: { topicId, text, options: [...options] },
      update: { $setOnInsert: { ...question.toObject({ virtuals: false }), topicId,
        createdAt: new Date(), updatedAt: new Date() } },
      upsert: true, timestamps: false,
    } };
  });
  const result = await Question.bulkWrite(operations);
  console.info("Added", result.upsertedCount, "questions. Already present:", result.matchedCount);
  if (questionsOnly) return mongoose.disconnect();
  if (adminEmail || adminPassword) {
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        name: "Admin",
        email: adminEmail,
        password: await bcrypt.hash(adminPassword, 12),
        role: "admin",
        totalScore: 0,
      });
      console.info("✅ Admin created from configured seed credentials");
    } else {
      console.info("ℹ️ Configured admin already exists");
    }
  } else {
    console.info("ℹ️ Admin bootstrap skipped; configure SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD when needed");
  }
  console.info("\n🎉 Seed complete");
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error("Quiz seed failed", error.name, error.code || "", error.syscall || "");
  process.exit(1);
});
