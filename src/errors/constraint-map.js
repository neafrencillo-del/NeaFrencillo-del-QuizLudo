// A database rule was broken -> what the client should hear.
// The key is the constraint name from YOUR migration. PostgreSQL names a
// foreign key "<table>_<column>_fkey" when the migration does not name it.
// Write one entry for each constraint a client can hit. Example:
//
// A constraint that is not listed here still answers 409, with the code CONFLICT.
module.exports = {
  uq_users_school_id: {
    status: 409,
    code: 'SCHOOL_ID_TAKEN',
    message: 'That school ID is already registered.',
  },
  uq_users_email: {
    status: 409,
    code: 'EMAIL_TAKEN',
    message: 'That email address is already registered.',
  },
  uq_session_players_session_nickname: {
    status: 409,
    code: 'NICKNAME_TAKEN',
    message: 'That nickname is already used in this game.',
  },
  uq_session_players_session_user: {
    status: 409,
    code: 'SEAT_ALREADY_TAKEN',
    message: 'This account already has a seat in that game.',
  },
  uq_answers_session_player_question: {
    status: 409,
    code: 'ANSWER_ALREADY_SUBMITTED',
    message: 'This player has already answered that question.',
  },
  sessions_question_set_id_fkey: {
    status: 409,
    code: 'QUESTION_SET_IN_USE',
    message: 'This question set has been used in a game and cannot be deleted.',
  },
};
