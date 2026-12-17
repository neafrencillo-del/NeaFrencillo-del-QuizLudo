module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'Question',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      question_set_id: { type: DataTypes.INTEGER, allowNull: true },
      question_text: { type: DataTypes.TEXT, allowNull: true },
      choices_json: { type: DataTypes.TEXT, allowNull: true },
      correct_index: { type: DataTypes.INTEGER, allowNull: true },
      time_limit_sec: { type: DataTypes.INTEGER, allowNull: true },
    },
    { tableName: 'questions', timestamps: false }
  );
