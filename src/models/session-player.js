module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'SessionPlayer',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      session_id: { type: DataTypes.INTEGER, allowNull: true },
      user_id: { type: DataTypes.INTEGER, allowNull: true },
      nickname: { type: DataTypes.TEXT, allowNull: true },
      color: { type: DataTypes.TEXT, allowNull: true },
      score: { type: DataTypes.INTEGER, allowNull: true },
      token_1_pos: { type: DataTypes.INTEGER, allowNull: true },
      token_2_pos: { type: DataTypes.INTEGER, allowNull: true },
      is_bot: { type: DataTypes.INTEGER, allowNull: true },
      last_seen: { type: DataTypes.DOUBLE, allowNull: true },
      joined_at: { type: DataTypes.DATE, allowNull: true },
    },
    { tableName: 'session_players', timestamps: true, createdAt: 'joined_at', updatedAt: false }
  );
