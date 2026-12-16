const Question = require("../models/Question");
const QuizAttempt = require("../models/QuizAttempt");
const Topic = require("../models/Topic");
const User = require("../models/User");
const { topologicalSort, getTopicsWithStatus } = require("../algorithms/graph");

const getTopics = async (req, res) => {
  try {
    const { mode } = req.query;

    const filter = {};
    if (mode && ["viva", "nptel"].includes(mode)) {
      filter.mode = mode;
    }

    const topics = await Topic.find(filter)
      .populate("prerequisites", "_id name")
      .lean();

    const sortedIds = topologicalSort(
      topics.map(t => ({
        _id: t._id.toString(),
        prerequisites: t.prerequisites.map(p => p._id.toString())
      }))
    );

    const topicMap = new Map(
      topics.map(t => [t._id.toString(), t])
    );

    const orderedTopics = sortedIds
      .map(id => topicMap.get(id))
      .filter(Boolean);

    let result = orderedTopics;

    if (req.user) {
      const user = req.user;

      const ids = orderedTopics.map(topic => topic._id);
      const [counts, scores] = await Promise.all([
        Question.aggregate([
          { $match: { topicId: { $in: ids } } },
          { $group: { _id: "$topicId", count: { $sum: 1 } } },
        ]),
        QuizAttempt.aggregate([
          { $match: { userId: user._id, topicId: { $in: ids } } },
          { $group: { _id: "$topicId", best: { $max: "$percentage" } } },
        ]),
      ]);
      const questionCounts = new Map(counts.map(row => [String(row._id), row.count]));
      const bestPercentages = new Map(scores.map(row => [String(row._id), row.best]));

      result = orderedTopics.map(topic => {
        const topicId = topic._id.toString();
        const progress = user.progress.get(topicId);
        const completed = progress?.completed || false;
        const prereqIds = topic.prerequisites.map(p => p._id.toString());

        const unlocked = prereqIds.every(pid => {
          const p = user.progress.get(pid);
          return p?.completed === true;
        });

        return {
          ...topic,
          unlocked,
          completed,
          questionCount: questionCounts.get(topicId) ?? 0,
          bestPercentage: bestPercentages.get(topicId) ?? null,
          bestScore: progress?.bestScore || 0,
        };
      });
    }

    res.json({ topics: result });

  } catch (err) {
    console.error("Request failed");
    res.status(500).json({ error: "Request failed" });
  }
};

const getTopic = async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id).populate("prerequisites");
    if (!topic) return res.status(404).json({ error: "Topic not found" });
    res.json({ topic });
  } catch (err) {
    res.status(500).json({ error: "Request failed" });
  }
};

const createTopic = async (req, res) => {
  try {
    const topic = await Topic.create(req.body);
    res.status(201).json({ topic });
  } catch (err) {
    res.status(400).json({ error: "Request failed" });
  }
};

const updateTopic = async (req, res) => {
  try {
    const topic = await Topic.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!topic) return res.status(404).json({ error: "Topic not found" });
    res.json({ topic });
  } catch (err) {
    res.status(400).json({ error: "Request failed" });
  }
};

const deleteTopic = async (req, res) => {
  try {
    const topic = await Topic.findByIdAndDelete(req.params.id);
    if (!topic) return res.status(404).json({ error: "Topic not found" });
    res.json({ message: "Topic deleted" });
  } catch (err) {
    res.status(500).json({ error: "Request failed" });
  }
};

module.exports = { getTopics, getTopic, createTopic, updateTopic, deleteTopic };
