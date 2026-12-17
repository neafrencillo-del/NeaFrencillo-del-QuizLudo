// ONE Sequelize instance (one connection pool) for the whole API.
// Every other file imports it from here - nobody opens a second one.
const { Sequelize, DataTypes } = require('sequelize');
const env = require('../config/env');
const dbConfig = require('../config/database')[env.nodeEnv];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  dbConfig
);

const User = require('./user')(sequelize, DataTypes);
const Host = require('./host')(sequelize, DataTypes);
const QuestionSet = require('./question-set')(sequelize, DataTypes);
const Question = require('./question')(sequelize, DataTypes);
const Session = require('./session')(sequelize, DataTypes);
const SessionPlayer = require('./session-player')(sequelize, DataTypes);
const Answer = require('./answer')(sequelize, DataTypes);

Host.hasMany(QuestionSet, { foreignKey: 'host_id' });
QuestionSet.belongsTo(Host, { foreignKey: 'host_id' });
User.hasOne(Host, { as: 'hostProfile', foreignKey: 'user_id' });
Host.belongsTo(User, { as: 'user', foreignKey: 'user_id' });
User.hasMany(QuestionSet, { as: 'ownedQuestionSets', foreignKey: 'owner_user_id' });
QuestionSet.belongsTo(User, { as: 'owner', foreignKey: 'owner_user_id' });
Host.hasMany(Session, { foreignKey: 'host_id' });
Session.belongsTo(Host, { foreignKey: 'host_id' });
QuestionSet.hasMany(Question, { foreignKey: 'question_set_id' });
Question.belongsTo(QuestionSet, { foreignKey: 'question_set_id' });
QuestionSet.hasMany(Session, { foreignKey: 'question_set_id' });
Session.belongsTo(QuestionSet, { foreignKey: 'question_set_id' });
Session.hasMany(SessionPlayer, { foreignKey: 'session_id' });
SessionPlayer.belongsTo(Session, { foreignKey: 'session_id' });
User.hasMany(SessionPlayer, { foreignKey: 'user_id' });
SessionPlayer.belongsTo(User, { foreignKey: 'user_id' });
Session.belongsTo(SessionPlayer, { as: 'roundWinner', foreignKey: 'round_winner' });
Session.hasMany(Answer, { foreignKey: 'session_id' });
Answer.belongsTo(Session, { foreignKey: 'session_id' });
Question.hasMany(Answer, { foreignKey: 'question_id' });
Answer.belongsTo(Question, { foreignKey: 'question_id' });
SessionPlayer.hasMany(Answer, { foreignKey: 'session_player_id' });
Answer.belongsTo(SessionPlayer, { foreignKey: 'session_player_id' });

module.exports = {
  sequelize,
  Sequelize,
  DataTypes,
  User,
  Host,
  QuestionSet,
  Question,
  Session,
  SessionPlayer,
  Answer,
};
