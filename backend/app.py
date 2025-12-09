from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd

app = Flask(__name__)
CORS(app)

# Load dataset
df = pd.read_excel("dataset.csv.xlsx")

# Convert numeric columns
df["Amount"] = pd.to_numeric(df["Amount"], errors="coerce")
df["Savings"] = pd.to_numeric(df["Savings"], errors="coerce")

@app.route("/", methods=["GET"])
def home():
    return jsonify({"message": "Backend Running Successfully"})


@app.route("/summary", methods=["GET"])
def summary():
    total_income = df[df["Type"] == "Income"]["Amount"].sum()
    total_expense = df[df["Type"] == "Expense"]["Amount"].sum()
    total_savings = df["Savings"].sum()

    result = {
        "total_income": float(total_income),
        "total_expense": float(total_expense),
        "total_savings": float(total_savings),
        "balance": float(total_income - total_expense)
    }

    return jsonify(result)


if __name__ == "__main__":
    app.run(debug=True)
