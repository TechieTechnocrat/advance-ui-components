import React from "react";
import { FAQChat } from "./components/FAQChat";
import { decisionTree } from "./utils/decisionTree";
import "./styles/_FAQChat.scss";

export default function App() {
  return (
    <div style={{ padding: "20px", fontFamily: "Poppins, sans-serif" }}>
      <h1>TreeBasedChat Demo</h1>
      <p>Click the chat button in the bottom-right corner to test the FAQ chatbot.</p>
      <FAQChat
        decisionTree={decisionTree}
        orgName="Demo Municipality"
        triggerLabel="Ask Us"
        position="bottom-right"
        width={380}
        height={600}
        autoOpen={false}
      />
    </div>
  );
}
