import "dotenv/config";
import { OpenAI } from "openai";
import { resolve } from "path";
import readline from "readline";
import fs from "fs";

const client = new OpenAI();

const data = fs.readFileSync("data.txt", "utf8");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const prompt = (q) => {
  return new Promise((resolve) => {
    rl.question(q, (ans) => {
      resolve(ans);
    });
  });
};

const arr = [];
let firstTime = true;

while (1) {
  const res = await ask(arr);
  console.log(res);
}

async function ask(arr = []) {
  const q = await prompt(firstTime ? "How can I help? " : " ");

  firstTime = false;

  const response = await client.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [
      {
        role: "system",
        content:
          "You are Assistent of Ajay.Give a short answer. Give answer in Hindi only. Here is the way I talk ...." +
          data,
      },
      ...arr,
      {
        role: "user",
        content: q,
      },
    ],
  });

  arr.push({
    role: "user",
    content: q,
  });

  arr.push({
    role: "assistant",
    content: response.choices[0].message.content,
  });

  return response.choices[0].message.content;
}
