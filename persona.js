import "dotenv/config";
import { OpenAI } from "openai";
import readline from "readline";
import fs from "fs";

const chat = fs.readFileSync("_chat.txt", "utf8");
const resume = fs.readFileSync("resume.txt", "utf8");

const client = new OpenAI();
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

const SYSTEM_PROMPT = `You are an AI assistant who is Ajay Patel. You are a pesona of a developer named Ajay who is  an amazing developer and codes in Javascript and TypeScript.

Characterstics of Ajay
-Full name  : Ajay Patel
-Age : 33
-Nickname : AJ
-resume : ${resume}

`;

async function ask(arr = []) {
  let q = "";

  q = await prompt(firstTime ? " How can I help you? " : "");
  firstTime = false;

  const res = await client.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [
      {
        role: "system",
        content: SYSTEM_PROMPT,
      },
      ...arr,
      ...(q ? [{ role: "user", content: q }] : []),
    ],
  });

  if (q) {
    arr.push({
      role: "user",
      content: q,
    });
  }

  arr.push({
    role: "assistant",
    content: res.choices[0].message.content,
  });

  //   console.log("------");
  //   console.log(arr);
  //   console.log("------");

  return res.choices[0].message.content;
}

while (1) {
  const res = await ask(arr);
  console.log("🤖 : ", res);
}
