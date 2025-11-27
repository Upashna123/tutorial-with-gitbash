import { useState, useEffect } from "react";
import StrengthChecker from "../utils/StrengthChecker";
import {
  onSnapshot,
  collection,
  query,
  orderBy,
  doc,
  deleteDoc,
} from "firebase/firestore";
import { addDoc as dbAdd } from "firebase/firestore";
import { toast } from "react-toastify";
import {
  AiFillDelete,
  AiOutlineDoubleLeft,
  AiOutlineDoubleRight,
} from "react-icons/ai";
import { db } from "../firebase";

const PasswordGenerator = () => {
  const [userSentence, setUserSentence] = useState("");
  const [password, setPassword] = useState("");
  const [length, setLength] = useState(8);

  const [page, setPage] = useState(1);
  const [copied, setCopied] = useState(false);
  const [passwords, SetPasswords] = useState([]);

  const copyPassword = () => {
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 1000);
  };

  useEffect(() => {
    const colRef = collection(db, "passwords");
    const q = query(colRef, orderBy("createdAt"));
    onSnapshot(q, (snap) => {
      SetPasswords(
        snap.docs.map((doc) => ({
          ...doc.data(),
          id: doc.id,
        }))
      );
    });
  }, []);

  // ===============================
  // 🚀 MAIN PASSWORD GENERATOR
  const customGeneratePassword = () => {
    if (!userSentence) {
      toast.error("Enter a memorable sentence first");
      return;
    }

    // remove spaces
    let base = userSentence.replace(/\s+/g, "");

    // convert letters to symbols
    base = base
      .replace(/a/gi, "@")
      .replace(/i/gi, "1")
      .replace(/e/gi, "3")
      .replace(/o/gi, "0")
      .replace(/s/gi, "$")
      .replace(/t/gi, "+");

    // ALWAYS cut or expand to desired length:
    if (base.length > length) {
      base = base.slice(0, length);
    } else {
      while (base.length < length) {
        base += Math.floor(Math.random() * 10).toString();
      }
    }

    setPassword(base);
  };

  const savePassword = (password) => {
    if (!password) {
      toast.error("No password to save");
      return;
    }

    const colRef = collection(db, "passwords");
    dbAdd(colRef, {
      generatedPassword: password,
      createdAt: new Date(),
      originalSentence: userSentence,
    });
    toast.success("PASSWORD SAVED");
  };

  const delPassword = (id) => {
    deleteDoc(doc(db, "passwords", id));
    toast.success("PASSWORD DELETED");
  };

  const selectPageHandle = (selectedPage) => {
    if (
      selectedPage >= 1 &&
      selectedPage <= Math.ceil(passwords.length / 5) &&
      selectedPage !== page
    ) {
      setPage(selectedPage);
    }
  };

  function generatePassword() {
    const charset =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";

    let newPassword = "";
    for (let i = 0; i < length; i++) {
      newPassword += charset.charAt(Math.floor(Math.random() * charset.length));
    }

    setPassword(newPassword);
  }

  return (
    <div className="content">
      <div className="content-container">
        <div className="content-header">
          <h1 className="password">{password}</h1>
          <button className="copy" onClick={copyPassword}>
            {copied ? "copied" : "copy"}
          </button>
          <button className="copy" onClick={customGeneratePassword}>
            generate
          </button>
          <button className="copy" onClick={() => savePassword(password)}>
            save
          </button>
        </div>

        <div className="pass-length">
          <span>
            <label>number of characters</label>
            <label>{length}</label>
          </span>
          <input
            type="range"
            min="4"
            max="20"
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
          />
        </div>

        <div className="user-inputs">
          <input
            type="text"
            placeholder="Enter any memorable sentence"
            onChange={(e) => setUserSentence(e.target.value)}
          />
        </div>

        <StrengthChecker password={password} />
      </div>

      <div className="generated-passwords">
        <div className="password-component">
          {passwords.slice(page * 5 - 5, page * 5).map((data) => {
            return (
              <div className="password-item" key={data.id}>
                <p>{data.generatedPassword}</p>
                <button
                  className="del-password"
                  onClick={() => delPassword(data.id)}
                >
                  <AiFillDelete />
                </button>
              </div>
            );
          })}
        </div>

        <div className="pagination-component">
          {passwords.length > 0 && (
            <div className="pagination">
              <span
                className={page > 1 ? "" : "page-disable"}
                onClick={() => selectPageHandle(page - 1)}
              >
                <AiOutlineDoubleLeft />
              </span>
              {[...Array(Math.ceil(passwords.length / 5))].map((_, i) => {
                return (
                  <span
                    className={page === i + 1 ? "page-selected" : ""}
                    onClick={() => selectPageHandle(i + 1)}
                    key={i}
                  >
                    {i + 1}
                  </span>
                );
              })}
              <span
                className={page < passwords.length / 5 ? "" : "page-disable"}
                onClick={() => selectPageHandle(page + 1)}
              >
                <AiOutlineDoubleRight />
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PasswordGenerator;
