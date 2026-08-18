import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const DB_NAME = "mydb";
  const VERSION = 1;

  const [users, setUsers] = useState([]);

  const handleConnectDB = () => {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, VERSION);

      req.onupgradeneeded = () => {
        const db = req.result;

        const options = {
          keyPath: "id",
          autoIncrement: true,
        };

        if (!db.objectStoreNames.contains("users")) {
          db.createObjectStore("users", options);
        }
      };

      req.onsuccess = () => resolve(req.result);

      req.onerror = () => reject(req.error);
    });
  };

  const storeData = async () => {
    try {
      const db = await handleConnectDB();

      const payload = {
        name: `User ${Date.now()}`,
        email: `user${Date.now()}@mail.com`,
      };

      const request = db
        .transaction("users", "readwrite")
        .objectStore("users")
        .add(payload);

      request.onsuccess = () => {
        console.log("Data stored");
        fetchData();
      };
    } catch (err) {
      console.error(err);
    }
  };

  const fetchData = async () => {
    try {
      const db = await handleConnectDB();

      const request = db
        .transaction("users", "readonly")
        .objectStore("users")
        .getAll();

      request.onsuccess = (e) => {
        setUsers(e.target.result);
      };
    } catch (err) {
      console.error(err);
    }
  };

  const updateData = async (id) => {
    try {
      const db = await handleConnectDB();

      const transaction = db.transaction("users", "readwrite");
      const store = transaction.objectStore("users");

      const req = store.get(id);

      req.onsuccess = (e) => {
        const data = e.target.result;

        if (!data) return;

        data.name = "Updated User";

        const updateReq = store.put(data);

        updateReq.onsuccess = () => {
          console.log("Updated");
          fetchData();
        };
      };
    } catch (err) {
      console.error(err);
    }
  };

  const deleteData = async (id) => {
    try {
      const db = await handleConnectDB();

      const request = db
        .transaction("users", "readwrite")
        .objectStore("users")
        .delete(id);

      request.onsuccess = () => {
        console.log("Deleted");
        fetchData();
      };
    } catch (err) {
      console.error(err);
    }
  };

  const clearAll = async () => {
    try {
      const db = await handleConnectDB();

      const request = db
        .transaction("users", "readwrite")
        .objectStore("users")
        .clear();

      request.onsuccess = () => {
        setUsers([]);
      };
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="container">
      <h1>IndexedDB CRUD Demo</h1>

      <div className="actions">
        <button className="add-btn" onClick={storeData}>
          Add User
        </button>

        <button className="clear-btn" onClick={clearAll}>
          Clear All
        </button>
      </div>

      <div className="users">
        {users.length === 0 ? (
          <p>No users found</p>
        ) : (
          users.map((user) => (
            <div className="card" key={user.id}>
              <h3>{user.name}</h3>
              <p>{user.email}</p>

              <div className="card-actions">
                <button
                  className="edit-btn"
                  onClick={() => updateData(user.id)}
                >
                  Update
                </button>

                <button
                  className="delete-btn"
                  onClick={() => deleteData(user.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
