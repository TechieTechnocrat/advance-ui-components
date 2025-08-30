import React, {
  useState,
  useEffect,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
import { X } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  formatNowDDMMYYYYHHMM,
  toLabel,
  nodeHasOptions,
  buildDisplayEntitiesFromNode,
  getNodeByPath,
  findPathById,
  updateTreeWithPatch,
  addBranch,
} from "../../utils/utils";

const DEFAULT_ORG = "OrganizationName";
const TYPING_MS = 350;

const springFast = { type: "spring", stiffness: 360, damping: 28, mass: 0.8 };
const springMed = { type: "spring", stiffness: 280, damping: 26, mass: 0.9 };

function ThumbStrip({ imgs }) {
  const VISIBLE = 4;
  const [cursor, setCursor] = useState(0);
  const [openIndex, setOpenIndex] = useState(null);
  if (!Array.isArray(imgs) || imgs.length === 0) return null;

  const canPrev = cursor > 0;
  const canNext = cursor + VISIBLE < imgs.length;
  const visible = imgs.slice(cursor, cursor + VISIBLE);

  const nextThumbPage = () =>
    canNext && setCursor((c) => Math.min(c + VISIBLE, imgs.length - VISIBLE));
  const prevThumbPage = () =>
    canPrev && setCursor((c) => Math.max(0, c - VISIBLE));

  return (
    <motion.div
      className="hfc__chunk hfc__chunk--images"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={springMed}
      layout="position"
    >
      <div className="hfc__thumbbar" role="list" aria-label="Image examples">
        {canPrev && (
          <motion.button
            className="hfc__thumbnav hfc__thumbnav--prev"
            onClick={prevThumbPage}
            aria-label="Previous images"
            whileTap={{ scale: 0.95 }}
          >
            ‹
          </motion.button>
        )}
        {visible.map((img, i) => (
          <motion.button
            key={`${img.src}-${i}`}
            className="hfc__thumb"
            onClick={() => setOpenIndex(cursor + i)}
            aria-label={img?.alt || "open image"}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <img src={img.src} alt={img?.alt || ""} />
          </motion.button>
        ))}
        {canNext && (
          <motion.button
            className="hfc__thumbnav hfc__thumbnav--next"
            onClick={nextThumbPage}
            aria-label="Next images"
            whileTap={{ scale: 0.95 }}
          >
            ›
          </motion.button>
        )}
      </div>

      <div className="hfc__imgHint">Tap a thumbnail to enlarge.</div>

      <AnimatePresence>
        {openIndex !== null && (
          <motion.div
            className="hfc__lightbox"
            role="dialog"
            aria-modal="true"
            onClick={() => setOpenIndex(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
          >
            <motion.div
              className="hfcImgModal__content"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{
                type: "spring",
                stiffness: 360,
                damping: 28,
                mass: 0.8,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={imgs[openIndex]?.src}
                alt={imgs[openIndex]?.alt || ""}
              />
              <motion.button
                className="hfc__close"
                onClick={() => setOpenIndex(null)}
                aria-label="Close"
                whileTap={{ scale: 0.92 }}
              >
                <X size={14} />
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ================== Chat component (patchable) ================== */
const FAQChatInner = (
  {
    decisionTree: initialTree,
    orgName = DEFAULT_ORG,
    triggerLabel = `Ask ${DEFAULT_ORG}`,
    width = 360,
    height = 600,
    position = "bottom-right",
    autoOpen = false,
    patches = [],
    onReady,
  },
  ref
) => {
  const prefersReducedMotion = useReducedMotion();

  const [isOpen, setIsOpen] = useState(autoOpen);
  const [tree, setTree] = useState(() => initialTree);
  const [history, setHistory] = useState([]);
  const [currentNode, setCurrentNode] = useState(initialTree);
  const [conversation, setConversation] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

  const bodyRef = useRef(null);
  const endRef = useRef(null);

  /* ---------- API exposed to parent ---------- */
  const api = {
    patchNode: ({ pathIds, key, value, op = "append" }) => {
      setTree((prev) => updateTreeWithPatch(prev, { pathIds, key, value, op }));
      setTimeout(() => {
        const path = findPathById(tree, currentNode.id);
        const fresh = (path && getNodeByPath(tree, path).node) || currentNode;
        pushAppFromNode(fresh, true);
      }, 0);
    },

    addBranch: ({ pathIds, option }) => {
      setTree((prev) => addBranch(prev, pathIds, option));
      setTimeout(() => {
        const path = findPathById(tree, currentNode.id);
        const fresh = (path && getNodeByPath(tree, path).node) || currentNode;
        pushAppFromNode(fresh, true);
      }, 0);
    },

    replaceTree: (newTree) => {
      setTree(newTree);
      setHistory([]);
      setCurrentNode(newTree);
      setConversation([]);
      pushAppFromNode(newTree, true);
    },

    getTree: () => tree,
  };

  useImperativeHandle(ref, () => api, [tree, currentNode]);

  useEffect(() => {
    if (typeof onReady === "function") onReady(api);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- Apply incoming patches prop ---------- */
  useEffect(() => {
    if (!Array.isArray(patches) || patches.length === 0) return;
    setTree((prev) => {
      let t = prev;
      for (const p of patches) t = updateTreeWithPatch(t, p);
      return t;
    });
    const maybe = patches[patches.length - 1];
    if (maybe?.pathIds?.length) {
      const path = findPathById(tree, currentNode.id);
      const fresh = (path && getNodeByPath(tree, path).node) || currentNode;
      pushAppFromNode(fresh, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(patches)]);

  /* ---------- Seed the conversation ---------- */
  useEffect(() => {
    if (conversation.length === 0) pushAppFromNode(initialTree, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function pushAppFromNode(node, replace = false) {
    const blocks = buildDisplayEntitiesFromNode(node);
    const appMsg = {
      entity_interacting: "app",
      timestamp: formatNowDDMMYYYYHHMM(),
      display_entity: blocks,
    };
    setConversation((prev) => (replace ? [appMsg] : [...prev, appMsg]));
  }

  function goBack() {
    if (history.length === 0) return;
    const prevStack = [...history];
    const prevNode = prevStack.pop();
    setHistory(prevStack);
    setCurrentNode(prevNode);
    setConversation([]);
    pushAppFromNode(prevNode, true);
  }

  function withTyping(fn) {
    setIsTyping(true);
    setTimeout(() => {
      try {
        fn();
      } finally {
        setIsTyping(false);
      }
    }, TYPING_MS);
  }

  function handleOptionSelect(option) {
    const label = toLabel(option);

    const userMsg = {
      entity_interacting: "user",
      timestamp: formatNowDDMMYYYYHHMM(),
      display_entity: [{ typeofdiv: "text", data: label, options: [] }],
    };
    setConversation((prev) => [...prev, userMsg]);

    withTyping(() => {
      if (option?.backToMain) {
        setHistory([]); // Clear entire history
        setCurrentNode(initialTree); // Reset to root
        setConversation([]); // Clear previous chat UI
        pushAppFromNode(initialTree, true);
        return;
      }

      if (option?.back) {
        goBack();
        return;
      }
      if (option?.next) {
        setHistory((prev) => [...prev, currentNode]);

        const path = findPathById(tree, option.next.id);
        const freshNext = path ? getNodeByPath(tree, path).node : null;

        const nextNode = freshNext || option.next; // fallback
        setCurrentNode(nextNode);
        pushAppFromNode(nextNode);
      }
    });
  }

  /* ---------- Animation variants ---------- */
  const modalVariants = prefersReducedMotion
    ? {}
    : {
        hidden: { opacity: 0, scale: 0.96, y: 8 },
        visible: { opacity: 1, scale: 1, y: 0, transition: springFast },
        exit: { opacity: 0, scale: 0.96, y: 8, transition: { duration: 0.12 } },
      };

  const overlayVariants = prefersReducedMotion
    ? {}
    : {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { duration: 0.12 } },
        exit: { opacity: 0, transition: { duration: 0.1 } },
      };

  const listStagger = prefersReducedMotion
    ? {}
    : {
        visible: {
          transition: { staggerChildren: 0.03, delayChildren: 0.02 },
        },
      };

  const itemVariant = prefersReducedMotion
    ? {}
    : {
        hidden: { opacity: 0, y: 6 },
        visible: { opacity: 1, y: 0, transition: springMed },
      };

  /* ---------- Render Blocks ---------- */
  const renderBlock = (block, idx) => {
    if (block.typeofdiv === "text") {
      return (
        <motion.div
          key={idx}
          className="hfc__chunk hfc__chunk--text"
          variants={itemVariant}
          layout="position"
        >
          {String(block.data || "")
            .split("\n")
            .map((ln, i) => (
              <p key={i}>{ln}</p>
            ))}
        </motion.div>
      );
    }
    if (block.typeofdiv === "answer") {
      return (
        <motion.div
          key={idx}
          className="hfc__chunk hfc__chunk--answer"
          variants={itemVariant}
          layout="position"
        >
          {String(block.data || "")
            .split("\n")
            .map((ln, i) => (
              <p key={i}>{ln}</p>
            ))}
        </motion.div>
      );
    }
    if (block.typeofdiv === "images") {
      return <ThumbStrip key={idx} imgs={block.imgs} />;
    }
    if (block.typeofdiv === "mainoptions") {
      const list = block.options || [];
      return (
        <motion.div
          key={idx}
          className="hfc__chunk hfc__chunk--mainoptions"
          variants={itemVariant}
          layout="position"
        >
          <motion.div
            className="hfc__mainoptions"
            variants={listStagger}
            initial="visible"
            animate="visible"
          >
            {list.map((o, i) => {
              const text = toLabel(o);
              const isBack = !!o.back;
              return (
                <motion.button
                  key={`${text}-${i}`}
                  className={`hfc__mainopt ${isBack ? "is-back" : ""}`}
                  onClick={() => handleOptionSelect(o)}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.985 }}
                >
                  <span className="hfc__mainoptText">{text}</span>
                </motion.button>
              );
            })}
          </motion.div>
        </motion.div>
      );
    }
    if (block.typeofdiv === "options") {
      const list = block.options || [];
      return (
        <motion.div
          key={idx}
          className="hfc__chunk hfc__chunk--options"
          role="list"
          variants={itemVariant}
          layout="position"
        >
          <motion.div
            className="hfc__chips"
            variants={listStagger}
            initial="visible"
            animate="visible"
          >
            {list.map((o, i) => {
              const text = toLabel(o);
              return (
                <motion.button
                  key={`${text}-${i}`}
                  role="listitem"
                  className="hfc__chip"
                  onClick={() => handleOptionSelect(o)}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.985 }}
                >
                  {text}
                </motion.button>
              );
            })}
          </motion.div>
        </motion.div>
      );
    }
    return null;
  };

  useEffect(() => {
    if (!endRef.current) return;
    endRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [conversation, isTyping]);

  return (
    <>
      {/* Trigger button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            key="trigger"
            className="hfc__trigger"
            onClick={() => setIsOpen(true)}
            aria-label={`Open ${orgName} help`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="hfc__bubbleIcon">?</span>
            <span className="hfc__label">{triggerLabel}</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Modal + overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className={`hfc__overlay ${position}`}
            key="overlay"
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={overlayVariants}
          >
            <motion.div
              className={`hfc ${position}`}
              style={{ width, height }}
              key="modal"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              layout
            >
              <motion.header
                className="hfc__header"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={springMed}
                layout="position"
              >
                <span className="hfc__title">FAQ Section</span>
                <motion.button
                  className="hfc__closebtn"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close"
                  whileTap={{ scale: 0.92 }}
                >
                  <X size={16} />
                </motion.button>
              </motion.header>

              <motion.div
                className="hfc__body"
                role="log"
                aria-live="polite"
                ref={bodyRef}
                layout
              >
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={listStagger}
                  className="hfc__body__content"
                >
                  {conversation.map((msg, i) => (
                    <motion.div
                      key={i}
                      className={`hfc__msg hfc__msg--${
                        msg.entity_interacting === "user" ? "user" : "app"
                      }`}
                      variants={itemVariant}
                      layout="position"
                    >
                      <div className="hfc__payload">
                        {msg.display_entity?.map((block, bIdx) =>
                          renderBlock(block, bIdx)
                        )}
                      </div>
                      <div className="hfc__timestamp">{msg.timestamp}</div>
                    </motion.div>
                  ))}
                </motion.div>

                <AnimatePresence>
                  {isTyping && (
                    <motion.div
                      className="hfc__msg hfc__msg--app"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={springMed}
                    >
                      <div className="hfc__payload">
                        <div
                          className="hfc__chunk hfc__chunk--typing"
                          aria-label="Assistant is typing"
                        >
                          <span />
                          <span />
                          <span />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div ref={endRef} />
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export const FAQChat = forwardRef(FAQChatInner);
export default FAQChat;
