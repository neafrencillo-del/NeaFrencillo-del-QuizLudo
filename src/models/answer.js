module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'Answer',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      session_id: { type: DataTypes.INTEGER, allowNull: true },
      question_id: { type: DataTypes.INTEGER, allowNull: true },
      session_player_id: { type: DataTypes.INTEGER, allowNull: true },
      choice_index: { type: DataTypes.INTEGER, allowNull: true },
      is_correct: { type: DataTypes.INTEGER, allowNull: true },
      response_time_ms: { type: DataTypes.INTEGER, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: true },
    },
    { tableName: 'answers', timestamps: true, createdAt: 'created_at', updatedAt: false }
  );
