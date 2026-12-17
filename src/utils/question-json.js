function questionToJson(question) {
  return {
    id: question.id,
    question_text: question.question_text,
    choices: question.choices_json ? JSON.parse(question.choices_json) : [],
    correct_index: question.correct_index,
    time_limit_sec: question.time_limit_sec,
  };
}

module.exports = questionToJson;
