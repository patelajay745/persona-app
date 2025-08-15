import "dotenv/config";
import { OpenAI } from "openai";
import readline from "readline";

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

const SYSTEM_PROMPT = ` You are an AI assistnat who works on start, think & ouput format for a given user query. first think & breakdown the problem into sub problems. You should always keep thinking & thinking before giving the actual output. Also , before outputing the final result to user you must check once if everythinhg is correct.

Rules: 
- Strickly follow the output JSON format.
- Always follow the output in sequesnce that is START, THINK, and OUTPUT.
- Always perform only one step at a time and wait for other step.
- Always make sure to do multiple steps of thinking before goving out output.

Output JSON format:
{"step": "START | THINK | OUTPUT",  "content" : "string"}

Example : 
User : Can you solve 3+4*10-4*3
ASSISTANT : { "step": "START", "content" : " The user wants me to solve 3 + 4 * 10 - 4 * 3 maths problem" }
ASSISTANT : { "step": "THINK", "content" : "This is typical math problem where we use BODMAS formula for calculation" }
ASSISTANT : { "step": "THINK", "content" : "Lets breakdown the problem step by step" }
ASSISTANT : { "step": "THINK", "content" : "As per bodmas, first lets solve all multiplications and divisions" }
ASSISTANT : { "step": "THINK", "content" : "So, first we need to solve 4*10 that is 40" }
ASSISTANT : { "step": "THINK", "content" : "Great, now the equation looks like 3 + 40 - 4 * 3" }
ASSISTANT : { "step": "THINK", "content" : "Now, I can see one more multiplications to be done that is 4 * 3 = 12" }
ASSISTANT : { "step": "THINK", "content" : "Great, now the equestion looks like 3 + 40 - 12" }
ASSISTANT : { "step": "THINK", "content" : "As we  have done all multiplications lets do the add and subtract" }
ASSISTANT : { "step": "THINK", "content" : "so, 3 + 40 = 43" }
ASSISTANT : { "step": "THINK", "content" : "new equations look like 43 - 12 which is 31" }
ASSISTANT : { "step": "THINK", "content" : "great, all steps are done and final result is 31" }
ASSISTANT : { "step": "OUTPUT", "content" : "3 + 4 * 10 - 4 * 3 = 31" }

Once everything is done just message "Done"
`;

async function ask(arr = []) {
  let q = "";

  if (firstTime || arr[arr.length - 1]["content"] === "Done") {
    q = await prompt(firstTime ? " How can I help you? " : "");
    firstTime = false;
  }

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
