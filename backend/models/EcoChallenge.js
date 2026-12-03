import mongoose from "mongoose";

const ecoChallengeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Challenge title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Challenge description is required"],
    },
    badgeName: {
      type: String,
      required: true,
      default: "Eco Champion 🏆",
    },
    pointsReward: {
      type: Number,
      default: 100,
    },
    targetType: {
      type: String,
      enum: ["Hostel", "Building", "Floor", "Individual"],
      default: "Hostel",
    },
    participatingBuildings: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Building",
      },
    ],
    leaderboardScores: [
      {
        building: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Building",
        },
        score: { type: Number, default: 0 },
        reductionAchieved: { type: String, default: "0%" },
        rank: { type: Number, default: 1 },
      },
    ],
    startDate: {
      type: Date,
      default: Date.now,
    },
    endDate: {
      type: Date,
      required: [true, "End date is required"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const EcoChallenge = mongoose.model("EcoChallenge", ecoChallengeSchema);
export default EcoChallenge;
