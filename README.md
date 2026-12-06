# GitHub Profile Reporter

## About the Project

Describe what your program reports and which public GitHub API
endpoints it uses.

## Features

- Reports on two public GitHub users.
- Lists recently updated public repositories.
- Summarizes repository star counts.
- Handles missing users, rate limits, and network errors.

## Technologies Used

- JavaScript
- Node.js 22 or later
- GitHub REST API

## Week 2 Concepts Demonstrated

Explain where your code uses:

- Promises
- async/await
- Promise.all()
- try/catch/finally
- A custom error class
- A class with two separate instances

Show a short alternative example of consuming getReport()
with .then(), .catch(), and .finally().

## Questions

1. Why can the profile and repository requests run in parallel?

2. Why do you await response.json() after awaiting fetch()?

3. How does an HTTP 404 differ from a rejected fetch() request?

4. What does this.username refer to for each reporter instance?

5. Which callbacks appear in your program, and when do they run?

## How to Run

1. Install Node.js 22 or later and connect to the internet.
2. Clone or download this repository.
3. Run: node main.js
4. Describe how to change the two usernames in main.js.

## Sample Output

Paste a short successful run and one missing-user result.

## Author

Your Name

## Project Context

BeXpert — Week 2 Asynchronous JavaScript Fundamentals
