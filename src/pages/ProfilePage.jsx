import { useState, useMemo } from "react";
import { useTasks } from "../context/TaskContext";

export default function ProfilePage() {
  const { tasks } = useTasks();

  const [name, setName] = useState("Student User");
  const [role, setRole] = useState("React Developer");
  const [bio, setBio] = useState("Learning React with labs 3 & 4.");

  const done = tasks.filter((t) => t.done).length;
  const total = tasks.length;
  const active = total - done;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  const motivation = useMemo(() => {
    if (total === 0) return "Start adding tasks and build your progress 🚀";
    if (percent === 100) return "Amazing! You completed everything 🔥";
    if (percent > 70) return "Great job! You're almost done 💪";
    if (percent > 40) return "Good progress, keep going ✨";
    if (percent > 0) return "Small steps still count 🌱";
    return "Let’s get started 💡";
  }, [percent, total]);

  return (
    <div className="profilePage">
      <div className="card profileCard">
        <h3 className="cardTitle">My Profile</h3>

        <div className="profileGrid">
          <div className="profileForm">
            <label className="label">
              Name
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>

            <label className="label">
              Role
              <input
                className="input"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
            </label>

            <label className="label">
              Bio
              <textarea
                className="input"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </label>
          </div>

          <div className="profilePreview card">
            <div className="profileAvatar">{name.charAt(0).toUpperCase()}</div>
            <div className="profileName">{name}</div>
            <div className="profileRole">{role}</div>
            <div className="profileBio">{bio}</div>

            <div className="profileStats">
              <div className="miniBox">
                <div className="miniLabel">TOTAL</div>
                <div className="miniValue">{total}</div>
              </div>
              <div className="miniBox">
                <div className="miniLabel">DONE</div>
                <div className="miniValue">{done}</div>
              </div>
              <div className="miniBox">
                <div className="miniLabel">PROGRESS</div>
                <div className="miniValue">{percent}%</div>
              </div>
            </div>
          </div>
        </div>

        <div className="profileBottomGrid">
          <div className="card profileExtraCard">
            <h3 className="cardTitle">Progress</h3>

            <div className="progressSection">
              <div className="progressTopRow">
                <span className="progressLabel">Task Progress</span>
                <span className="progressPercent">{percent}%</span>
              </div>

              <div className="progressBarBig">
                <div
                  className="progressDone"
                  style={{ width: `${percent}%` }}
                />
                <div
                  className="progressActive"
                  style={{ width: `${100 - percent}%` }}
                />
              </div>

              <div className="progressLegendRow">
                <div className="legendItem">
                  <span className="legendDot doneDot" /> Done: {done}
                </div>
                <div className="legendItem">
                  <span className="legendDot activeDot" /> Active: {active}
                </div>
              </div>
            </div>
          </div>

          <div className="card profileExtraCard">
            <h3 className="cardTitle">Motivation</h3>

            <div className="motivationCard">
              <div className="motivationTitle">Your message</div>
              <div className="motivationText">{motivation}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}