import Input from "./input";
import Orb from "./orb";
import "./chatbot.css";

function Chatbot() {
  return (
    <section id="chatbot" className="chatbot">
      <h2>Chatbot</h2>
      <div className="chatbot-orb-wrap">
        <Orb size={180} />
        <p className="chatbot-hint">talk to neliuzx</p>
      </div>
      <Input onSubmit={(message) => console.log(message)} />
    </section>
  );
}

export default Chatbot;
