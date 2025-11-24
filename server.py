from flask import Flask, render_template, Response, request, jsonify
import json, os

app = Flask(__name__)

DATA_DIR = "data"
LEARN_DATA = "learn.json"
QUIZ_DATA = "quiz.json"

# Load learning data
with open(os.path.join(DATA_DIR, LEARN_DATA)) as f:
    stars = json.load(f)

# Load quiz data
with open(os.path.join(DATA_DIR, QUIZ_DATA)) as f:
    quiz_data = json.load(f)

score = 0


@app.route("/")
def welcome():
    return render_template("welcome.html")


@app.route("/learn/<stage>")
def learn(stage):
    # Validate the stage exists
    if stage not in stars:
        return "Stage not found", 404

    stars[stage]["clicked"] += 1
    return render_template("learn.html", stars=stars, stage=stage)


@app.route("/quiz/<int:num>")
def quiz(num):
    global score

    if num > len(quiz_data) or num <= 0:
        return "Question not found", 404

    if num == 1:
        score = 0
        return render_template("quiz.html", quiz=quiz_data, idx=num - 1)
    else:
        return render_template("quiz2.html")


@app.route("/quiz/results")
def quiz_results():
    total = sum(len(question["draggables"]["content"]) for question in quiz_data)
    return render_template("results.html", score=score, total=total)


@app.route("/quiz/score", methods=["PUT"])
def update_quiz_score():
    global score
    data = request.get_json()
    score += data.get("score")
    return jsonify({"total_score": score}), 200


if __name__ == "__main__":
    app.run(debug=True, port=5002)
