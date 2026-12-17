module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'Session',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      code: { type: DataTypes.TEXT, allowNull: true, unique: true },
      host_id: { type: DataTypes.INTEGER, allowNull: true },
      question_set_id: { type: DataTypes.INTEGER, allowNull: true },
      status: { type: DataTypes.TEXT, allowNull: true },
      started_at: { type: DataTypes.DATE, allowNull: true },
      ended_at: { type: DataTypes.DATE, allowNull: true },
      current_question_index: { type: DataTypes.INTEGER, allowNull: true },
      question_started_at: { type: DataTypes.DATE, allowNull: true },
      q_started_at: { type: DataTypes.DOUBLE, allowNull: true },
      round_winner: { type: DataTypes.INTEGER, allowNull: true },
      roll_pending: { type: DataTypes.INTEGER, allowNull: true },
      roll_deadline: { type: DataTypes.DOUBLE, allowNull: true },
      last_event: { type: DataTypes.TEXT, allowNull: true },
      last_die: { type: DataTypes.INTEGER, allowNull: true },
      winner_nickname: { type: DataTypes.TEXT, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: true },
    },
    { tableName: 'sessions', timestamps: true, createdAt: 'created_at', updatedAt: false }
  );
