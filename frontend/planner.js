let goals = [];

// Show / hide input based on checkbox
function toggleCategoryInput(checkbox) {
    const inputDiv = document.getElementById(checkbox.value + '-input');
    if (checkbox.checked) {
        inputDiv.style.display = 'block';
    } else {
        inputDiv.style.display = 'none';
        inputDiv.querySelector('input').value = '';
    }
}

// Add new goals
function addGoal() {
    const goalInputs = document.querySelectorAll('#additional-goals input');
    const name = goalInputs[0].value.trim();
    const amount = parseFloat(goalInputs[1].value);

    if (name && !isNaN(amount)) {
        goals.push({ name, amount });
        alert(`Added goal: ${name} - ₹${amount}`);
        goalInputs[0].value = '';
        goalInputs[1].value = '';
    } else {
        alert('Please enter valid goal name and amount.');
    }
}

// Main calculation
function calculateFinancialPlan() {
    const income = parseFloat(document.getElementById('income').value);
    const savingsGoal = parseFloat(document.getElementById('savings').value);
    const resultDiv = document.getElementById('result');

    if (isNaN(income) || isNaN(savingsGoal)) {
        resultDiv.innerHTML = "<p style='color:red'>Please enter valid income and savings goal!</p>";
        return;
    }

    const categories = ['Food','Travel','Subscription','Shopping','Recharge','Electricity','Entertainment'];
    let totalExpenses = 0;
    let categoryExpenses = {};

    categories.forEach(cat => {
        const checkbox = document.querySelector(`input[value="${cat}"]`);
        if (checkbox.checked) {
            const amount = parseFloat(document.getElementById(cat + '-input').querySelector('input').value) || 0;
            categoryExpenses[cat] = amount;
            totalExpenses += amount;
        }
    });

    const actualSavings = income - totalExpenses;

    let suggestion = `<h3>Financial Summary</h3>`;
    suggestion += `<p>Total Expenses: ₹${totalExpenses}</p>`;
    suggestion += `<p>Actual Savings: ₹${actualSavings}</p>`;

    // AI Suggestions
    suggestion += "<h3>AI Suggestions</h3><ul>";
    for (let cat in categoryExpenses) {
        const spent = categoryExpenses[cat];
        const recommended = Math.round(spent * 0.8);
        suggestion += `<li>${cat}: You spent ₹${spent}. Try around ₹${recommended} next month.</li>`;
    }
    suggestion += "</ul>";

    // Goals Tracking
    if (goals.length > 0) {
        suggestion += "<h3>Goals Tracker</h3><ul>";
        goals.forEach(goal => {
            const progress = Math.min(Math.round((actualSavings / goal.amount) * 100), 100);
            suggestion += `<li>${goal.name}: ${progress}% achieved (Target: ₹${goal.amount})</li>`;
        });
        suggestion += "</ul>";
    }

    // Weekly Planner
    suggestion += "<h3>Weekly Planner</h3><ul>";
    for (let cat in categoryExpenses) {
        const weekly = (categoryExpenses[cat] / 4).toFixed(2);
        suggestion += `<li>${cat}: Allocate ₹${weekly} per week.</li>`;
    }
    suggestion += "</ul>";

    resultDiv.innerHTML = suggestion;

    // Display Charts
    createExpenseChart(categoryExpenses);
    createSavingsChart(income, actualSavings);

    // 🔥 Fetch backend summary
    getBackendSummary();
}

// 🔥 Fetch summary from backend
function getBackendSummary() {
    fetch("http://127.0.0.1:5000/summary")
        .then(response => response.json())
        .then(data => {
            document.getElementById("result").innerHTML += `
                <hr>
                <h3>Backend Financial Summary</h3>
                <p><b>Total Income:</b> ₹${data.total_income}</p>
                <p><b>Total Expense:</b> ₹${data.total_expense}</p>
                <p><b>Total Savings:</b> ₹${data.total_savings}</p>
                <p><b>Balance:</b> ₹${data.balance}</p>
            `;
        })
        .catch(() => {
            document.getElementById("result").innerHTML += `
                <p style="color:red"><b>⚠ Backend not connected. Run app.py to view backend summary.</b></p>
            `;
        });
}

// Pie chart
function createExpenseChart(data) {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    if (window.expenseChartInstance) window.expenseChartInstance.destroy();
    window.expenseChartInstance = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: Object.keys(data),
            datasets: [{
                data: Object.values(data),
                backgroundColor: ['#00b4d8','#0096c7','#0077b6','#48cae4','#90e0ef','#caf0f8','#ADE8F4']
            }]
        }
    });
}

// Bar chart
function createSavingsChart(income, savings) {
    const ctx = document.getElementById('savingsChart').getContext('2d');
    if (window.savingsChartInstance) window.savingsChartInstance.destroy();
    window.savingsChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Income', 'Savings'],
            datasets: [{
                label: 'Amount (₹)',
                data: [income, savings],
                backgroundColor: ['#0077b6', '#00b4d8']
            }]
        },
        options: { scales: { y: { beginAtZero: true } } }
    });
}

// Download text file report
function downloadSummary() {
    const summary = document.getElementById('result').innerText;
    const blob = new Blob([summary], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = "Financial_Summary.txt";
    a.click();
    URL.revokeObjectURL(url);
}
