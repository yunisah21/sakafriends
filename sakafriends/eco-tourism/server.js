let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
let users = JSON.parse(localStorage.getItem("tourismUsers")) || [];
let photos = JSON.parse(localStorage.getItem("tourismPhotos")) || {};

window.toggleForm = function (type) {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const tabs = document.querySelectorAll(".tab");

  if (loginForm && registerForm) {
    loginForm.classList.toggle("active", type === "login");
    registerForm.classList.toggle("active", type === "register");

    if (tabs.length >= 2) {
      tabs[0].classList.toggle("active", type === "register");
      tabs[1].classList.toggle("active", type === "login");
    }
  }
};

window.showMessage = function (text, type) {
  const msg = document.getElementById("message");
  if (msg) {
    msg.innerHTML = `
            <div class="alert alert-${type} alert-dismissible fade show" style="padding: 10px; border-radius: 5px; margin-bottom: 15px; color: ${type === "danger" ? "#721c24" : "#155724"}; background-color: ${type === "danger" ? "#f8d7da" : "#d4edda"};">
                ${text}
            </div>`;
    setTimeout(() => {
      msg.innerHTML = "";
    }, 3000);
  }
};

window.logout = function () {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
};

//login & register
const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");

if (registerForm && loginForm) {
  registerForm.onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById("regName").value;
    const email = document.getElementById("regEmail").value;
    const password = document.getElementById("regPassword").value;

    if (users.find((u) => u.email === email)) {
      window.showMessage("Email sudah terdaftar!", "danger");
      return;
    }

    const user = { id: Date.now(), name, email, password };
    users.push(user);
    localStorage.setItem("tourismUsers", JSON.stringify(users));

    window.showMessage(`✅ Akun Sakafriends berhasil dibuat! Silakan masuk.`, "success");
    registerForm.reset();
    window.toggleForm("login");
  };

  loginForm.onsubmit = (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;
    const user = users.find(
      (u) => u.email === email && u.password === password,
    );

    if (!user) {
      window.showMessage("❌ Email atau password salah!", "danger");
      return;
    }

    localStorage.setItem("currentUser", JSON.stringify(user));
    window.location.href = "dashboard.html";
  };
}

//halaman dashboard
const photoGrid = document.getElementById("photoGrid");

if (photoGrid) {
  window.onload = () => {
    if (!currentUser) {
      window.location.href = "index.html";
      return;
    }
    document.getElementById("userName").textContent =
      "Halo, " + currentUser.name + "!";
    loadPhotos();
  };

  const uploadForm = document.getElementById("uploadForm");
  if (uploadForm) {
    uploadForm.onsubmit = (e) => {
      e.preventDefault();

      const title = document.getElementById("photoTitle").value;
      const location = document.getElementById("photoLocation").value;
      const fileInput = document.getElementById("photoFile");
      const file = fileInput.files[0];

      if (file && file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.src = event.target.result;
          img.onload = () => {
            const canvas = document.createElement("canvas");
            const MAX_WIDTH = 500;
            const scaleSize = MAX_WIDTH / img.width;
            canvas.width = MAX_WIDTH;
            canvas.height = img.height * scaleSize;

            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            const compressedBase64 = canvas.toDataURL("image/jpeg", 0.6);

            const photoData = {
              id: Date.now(),
              url: compressedBase64,
              name: title,
              location: location,
              date: new Date().toLocaleDateString("id-ID"),
              userId: currentUser.id,
            };

            try {
              if (!photos[currentUser.id]) photos[currentUser.id] = [];
              photos[currentUser.id].push(photoData);
              localStorage.setItem("tourismPhotos", JSON.stringify(photos));

              uploadForm.reset();
              const successMsg = document.getElementById("uploadSuccess");
              successMsg.textContent = `✅ Foto "${title}" berhasil disimpan!`;
              successMsg.style.display = "block";
              setTimeout(() => {
                successMsg.style.display = "none";
              }, 3000);

              loadPhotos();
            } catch (error) {
              alert(
                "❌ Gagal! Memori Browser benar-benar penuh. Hapus cache browser kamu.",
              );
            }
          };
        };
        reader.readAsDataURL(file);
      }
    };
  }

  function loadPhotos() {
    const userPhotos = photos[currentUser.id] || [];
    const countBadge = document.getElementById("photoCount");
    if (countBadge) countBadge.textContent = userPhotos.length;

    if (userPhotos.length === 0) {
      photoGrid.innerHTML =
        "<p style='text-align:center; width:100%; color:gray;'>Belum ada foto yang diupload.</p>";
      photoGrid.style.display = "block";
      return;
    }

    photoGrid.style.display = "grid";
    photoGrid.innerHTML = "";

    userPhotos.forEach((photo) => {
      const photoCard = document.createElement("div");
      photoCard.className = "photo-card";
      photoCard.innerHTML = `
                <img src="${photo.url}" alt="${photo.name}" style="width: 100%; height: 200px; object-fit: cover;">
                <div style="padding: 15px;">
                    <h5 style="margin: 0 0 5px 0; font-weight:bold;">${photo.name}</h5>
                    <p style="margin: 0; color: gray; font-size: 0.9em;"><i class="fas fa-map-marker-alt"></i> ${photo.location}</p>
                    <small style="color: #aaa; font-size: 0.8em;">${photo.date}</small>
                </div>
            `;
      photoGrid.appendChild(photoCard);
    });
  }
}
