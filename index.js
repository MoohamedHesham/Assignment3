///////////////////////////Part1: Node Internals (3 Grades):///////////////////////////
// 1. What is the Node.js Event Loop? (0.5 Grade)

// The Event Loop is one of the main parts of Node js that helps it handle asynchronous operations
//  It keeps checking if there are any tasks that are finished and ready to be executed
//  This allows Node js to handle multiple operations without waiting for each one to finish

// 2. What is Libuv and What Role Does It Play in Node.js? (0.5 Grade)

// Libuv is a library used by Node js to handle asynchronous operations
// It helps Node js to perform operations like file system tasks without blocking the main thread

// 3. How Does Node.js Handle Asynchronous Operations Under the Hood? (0.5 Grade)

// When Node js gets an asynchronous operation  it doesn't stop and wait for it and send the operation to the operating system or Libuv's Thread Pool
//  When the operation is finished, the callback is added to a queue and the Event Loop makes sure it gets executed

// 4. What is the Difference Between the Call Stack, Event Queue, and Event Loop in Node.js? (0.5 Grade)

// The Call Stack is where the JavaScript code is currently running
// The Event Queue store callbacks that are waiting to be executed
// The Event Loop keeps checking the Call Stack and when it is empty, it takes callbacks from the queue and sends them to the Call Stack.

// 5. What is the Node.js Thread Pool and How to Set the Thread Pool Size? (0.5 Grade)

// The Thread Pool is a group of threads used by Nodejs to handle some operations in the background, like file system operations
// The default size is 4 threads. We can change it using the UV_THREADPOOL_SIZE .
// UV_THREADPOOL_SIZE=8 node app.js   (thats make it 8 threads)

// 6. How Does Node.js Handle Blocking and Non-Blocking Code Execution? (0.5 Grade)

// With blocking code the main thread has to wait until the operation finishes which can slow down the application
// With non-blocking code Node js can start the operation and continue doing other things while waiting for it to finish
//  This makes Node js better at handling multiple requests at the same time

///////////////////////////Part2: Simple CRUD Operations Using Express.js:///////////////////////////

const express = require("express");
const fs = require("node:fs");
const app = express();
app.use(express.json());
const port = 4000;
const filePath = "./users.json";

// 1. Create an API that adds a new user to your users stored in a JSON file. (ensure that the email of the new user doesn’t exist before)(1
// Grades)
// o URL: POST /user

app.post("/user", (req, res) => {
  const { name, age, email } = req.body;
  fs.readFile(filePath, "utf8", (err, data) => {
    if (err) {
      console.error("Error reading file:", err);
      return res.status(500).send({ Message: "Internal Server Error" });
    }
    const users = JSON.parse(data);
    const existingUser = Object.values(users).find(
      (user) => user.email === email,
    );
    if (existingUser) {
      return res.status(400).send({ Message: "Email already exists" });
    }
    const newID =
      Object.keys(users).length > 0
        ? Math.max(...Object.keys(users).map(Number)) + 1
        : 1;
    users[newID] = { name, age, email };
    fs.writeFile(filePath, JSON.stringify(users, null, 2), (err) => {
      if (err) {
        console.error("Error writing file:", err);
        return res.status(500).send({ Message: "Internal Server Error" });
      }
      res.send({ Message: "User created successfully" });
    });
  });
});

// 2. Create an API that updates an existing user's name, age, or email by their ID. The user ID should be retrieved from the params. (1 Grade)
// Note: Remember to update the corresponding values in the JSON file
// o URL: PATCH /user/:id

app.patch("/user/:id", (req, res) => {
  const userId = parseInt(req.params.id);
  const { name, age, email } = req.body;
  fs.readFile(filePath, "utf8", (err, data) => {
    if (err) {
      console.error("Error reading file:", err);
      return res.status(500).send({ Message: "Internal Server Error" });
    }
    const users = JSON.parse(data);
    if (!users[userId]) {
      return res.status(404).send({ Message: "User ID not found" });
    }

    if (
      email &&
      Object.entries(users).some(
        ([id, user]) => id !== userId && user.email === email,
      )
    ) {
      return res.status(400).send({ Message: "Email already exists" });
    }
    // Update the user's information
    if (name !== undefined) users[userId].name = name;
    if (age !== undefined) users[userId].age = age;
    if (email !== undefined) users[userId].email = email;

    fs.writeFile(filePath, JSON.stringify(users, null, 2), (err) => {
      if (err) {
        console.error("Error writing file:", err);
        return res.status(500).send({ Message: "Internal Server Error" });
      }
      res.send({ Message: "User updated successfully" });
    });
  });
});

// 3. Create an API that deletes a User by ID. The user id should be retrieved from either the request body or optional params. (1 Grade)
// Note: Remember to delete the user from the file
// o URL: DELETE /user{/:id}

app.delete("/user/:id", (req, res) => {
  const userId = parseInt(req.params.id);
  fs.readFile(filePath, "utf8", (err, data) => {
    if (err) {
      console.error("Error reading file:", err);
      return res.status(500).send({ Message: "Internal Server Error" });
    }
    const users = JSON.parse(data);
    if (!users[userId]) {
      return res.status(404).send({ Message: "User ID not found" });
    }
    delete users[userId];
    fs.writeFile(filePath, JSON.stringify(users, null, 2), (err) => {
      if (err) {
        console.error("Error writing file:", err);
        return res.status(500).send({ Message: "Internal Server Error" });
      }
      res.send({ Message: "User deleted successfully" });
    });
  });
});

// 4. Create an API that gets a user by their name. The name will be provided as a query parameter. (1 Grade)
// o URL: GET /user/getByName

app.get("/user/getByName", (req, res) => {
  const { name } = req.query;
  if (!name) {
    return res
      .status(400)
      .send({ Message: "Name query parameter is required" });
  }
  fs.readFile(filePath, "utf8", (err, data) => {
    if (err) {
      console.error("Error reading file:", err);
      return res.status(500).send({ Message: "Internal Server Error" });
    }
    const users = JSON.parse(data);
    const user = Object.values(users).find(
      (user) => user.name.toLowerCase() === name.toLowerCase(),
    );
    if (!user) {
      return res.status(404).send({ Message: "User name not found" });
    }
    res.send(user);
  });
});

// 5. Create an API that gets all users from the JSON file. (0.5 Grade)
// o URL: GET /user

app.get("/user", (req, res) => {
  fs.readFile(filePath, "utf8", (err, data) => {
    if (err) {
      console.error("Error reading file:", err);
      return res.status(500).send({ Message: "Internal Server Error" });
    }
    const users = JSON.parse(data);
    res.send(Object.values(users));
  });
});

// 6. Create an API that filters users by minimum age. (1 Grade)
// o URL: GET /user/filter

app.get("/user/filter", (req, res) => {
  const { minAge } = req.query;
  if (!minAge) {
    return res
      .status(400)
      .send({ Message: "minAge query parameter is required" });
  }
  fs.readFile(filePath, "utf8", (err, data) => {
    if (err) {
      console.error("Error reading file:", err);
      return res.status(500).send({ Message: "Internal Server Error" });
    }
    const users = JSON.parse(data);
    const filteredUsers = Object.values(users).filter(
      (user) => user.age >= parseInt(minAge),
    );

    if (filteredUsers.length === 0) {
      return res.status(404).send({ Message: "No users found" });
    }
    res.send(filteredUsers);
  });
});

// 7. Create an API that gets User by ID. (0.5 Grade)
// o URL: GET /user/:id
// o Output :

app.get("/user/:id", (req, res) => {
  const userId = parseInt(req.params.id);
  fs.readFile(filePath, "utf8", (err, data) => {
    if (err) {
      console.error("Error reading file:", err);
      return res.status(500).send({ Message: "Internal Server Error" });
    }
    const users = JSON.parse(data);
    if (!users[userId]) {
      return res.status(404).send({ Message: "User ID not found" });
    }
    res.send(users[userId]);
  });
});

app.use((req, res, next) => {
  res.status(404).send({ Message: "404 URL not found" });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
