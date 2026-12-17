import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') {
    const error = Object.assign(new Error('Invalid activity input'), { status: 400 });
    throw error;
  }

  const { userId, teamId, type, minutes } = input as Record<string, unknown>;

  if (!userId || !teamId || !type || minutes === undefined) {
    const error = Object.assign(new Error('Missing required fields: userId, teamId, type, minutes'), { status: 400 });
    throw error;
  }

  if (typeof userId !== 'string' || typeof teamId !== 'string' || typeof type !== 'string' || typeof minutes !== 'number') {
    const error = Object.assign(new Error('Invalid field types'), { status: 400 });
    throw error;
  }

  if (!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(teamId)) {
    const error = Object.assign(new Error('Invalid user or team ID format'), { status: 400 });
    throw error;
  }

  const user = await User.findById(userId);
  if (!user) {
    const error = Object.assign(new Error('User not found'), { status: 404 });
    throw error;
  }

  const team = await Team.findById(teamId);
  if (!team) {
    const error = Object.assign(new Error('Team not found'), { status: 404 });
    throw error;
  }

  const points = minutes;
  const occurredAt = new Date();

  try {
    const activity = await Activity.create({
      user: userId,
      team: teamId,
      type,
      minutes,
      points,
      occurredAt,
    });

    return activity.toObject();
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError) {
      const error = Object.assign(new Error('Validation error'), { status: 400 });
      throw error;
    }
    throw err;
  }
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object') {
    const error = Object.assign(new Error('Invalid team input'), { status: 400 });
    throw error;
  }

  const { name, mascot, members } = input as Record<string, unknown>;

  if (!name) {
    const error = Object.assign(new Error('Team name is required'), { status: 400 });
    throw error;
  }

  try {
    const team = await Team.create({
      name,
      mascot: mascot || '',
      members: Array.isArray(members) ? members : [],
    });

    return team.toObject();
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError) {
      const error = Object.assign(new Error('Validation error'), { status: 400 });
      throw error;
    }
    throw err;
  }
}

export async function getLeaderboard() {
  const result = await Activity.aggregate([
    {
      $group: {
        _id: '$team',
        totalPoints: { $sum: '$points' },
      },
    },
    {
      $lookup: {
        from: 'teams',
        localField: '_id',
        foreignField: '_id',
        as: 'teamData',
      },
    },
    {
      $unwind: '$teamData',
    },
    {
      $sort: { totalPoints: -1 },
    },
    {
      $project: {
        _id: 0,
        teamName: '$teamData.name',
        totalPoints: 1,
      },
    },
  ]);

  return result.map((entry, index) => ({
    ...entry,
    rank: index + 1,
  }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail });
  if (!user) {
    const error = Object.assign(new Error('User not found'), { status: 404 });
    throw error;
  }

  const recentActivities = await Activity.find({ user: user._id }).sort({ occurredAt: -1 }).limit(5).lean();

  let suggestFocus = user.fitnessGoal;
  if (recentActivities.length > 0) {
    const activityTypes = recentActivities.map((a) => a.type);
    if (activityTypes.includes('run')) suggestFocus = 'endurance';
    else if (activityTypes.includes('strength')) suggestFocus = 'strength';
  }

  const workouts = await Workout.find({ focus: suggestFocus }).lean();

  if (workouts.length === 0) {
    const allWorkouts = await Workout.find().lean();
    return allWorkouts.slice(0, 1).map((w) => ({
      ...w,
      reason: `Based on your ${user.fitnessGoal} goal`,
    }));
  }

  return workouts.slice(0, 1).map((w) => ({
    ...w,
    reason: `Matches your ${suggestFocus} activity pattern`,
  }));
}

export { User };
