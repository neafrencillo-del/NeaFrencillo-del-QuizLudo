module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'Host',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: DataTypes.INTEGER, allowNull: true, unique: true },
      username: { type: DataTypes.TEXT, allowNull: true, unique: true },
      password_hash: { type: DataTypes.TEXT, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: true },
    },
    { tableName: 'hosts', timestamps: true, createdAt: 'created_at', updatedAt: false }
  );
