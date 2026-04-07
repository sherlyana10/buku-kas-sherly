document.addEventListener("DOMContentLoaded", function () {

  let data = JSON.parse(localStorage.getItem("kas")) || [];
  let editIndex = null;
  let chart; // grafik

  const tanggal = document.getElementById("tanggal");
  const ket = document.getElementById("keterangan");
  const jenis = document.getElementById("jenis");
  const nominalInput = document.getElementById("nominal");
  const btnSimpan = document.getElementById("btnSimpan");
  const btnBatal = document.getElementById("btnBatal");

  // Format Rupiah
  function formatRupiah(angka) {
    return "Rp " + angka.toLocaleString("id-ID");
  }

  // Format input
  nominalInput.addEventListener("input", function (e) {
    let value = e.target.value.replace(/\D/g, "");
    e.target.value = value ? parseInt(value).toLocaleString("id-ID") : "";
  });

  function simpanLocal() {
    localStorage.setItem("kas", JSON.stringify(data));
  }

  function resetForm() {
    tanggal.value = "";
    ket.value = "";
    jenis.value = "";
    nominalInput.value = "";
  }

  // TAMBAH / EDIT
  window.tambahData = function () {
    let nominal = nominalInput.value.replace(/\D/g, "");

    if (!tanggal.value || !ket.value || !jenis.value || !nominal) {
      alert("Semua input harus diisi!");
      return;
    }

    let item = {
      tanggal: tanggal.value,
      ket: ket.value,
      jenis: jenis.value,
      nominal: parseInt(nominal)
    };

    if (editIndex !== null) {
      data[editIndex] = item;
    } else {
      data.unshift(item);
    }

    editIndex = null;
    btnSimpan.innerText = "Simpan";
    btnBatal.style.display = "none";

    simpanLocal();
    render();
    resetForm();
  };

  // EDIT
  window.editData = function (index) {
    let item = data[index];

    tanggal.value = item.tanggal;
    ket.value = item.ket;
    jenis.value = item.jenis;
    nominalInput.value = item.nominal.toLocaleString("id-ID");

    editIndex = index;
    btnSimpan.innerText = "Update";
    btnBatal.style.display = "block";
  };

  // HAPUS
  window.hapusData = function (index) {
    if (confirm("Yakin mau hapus?")) {
      data.splice(index, 1);
      simpanLocal();
      render();
    }
  };

  // BATAL
  window.batalEdit = function () {
    editIndex = null;
    resetForm();
    btnSimpan.innerText = "Simpan";
    btnBatal.style.display = "none";
  };

  // FILTER
  function filterDataByDate(data, type) {
    let now = new Date();

    return data.filter(item => {
      let tgl = new Date(item.tanggal);

      if (type === "minggu") {
        let firstDay = new Date(now);
        firstDay.setDate(now.getDate() - now.getDay());
        return tgl >= firstDay;
      }

      if (type === "bulan") {
        return tgl.getMonth() === now.getMonth() &&
               tgl.getFullYear() === now.getFullYear();
      }

      if (type === "tahun") {
        return tgl.getFullYear() === now.getFullYear();
      }

      return true;
    });
  }

  // 🔥 FUNGSI GRAFIK
  function renderChart(masuk, keluar) {
    const ctx = document.getElementById("chartKas").getContext("2d");

    if (chart) {
      chart.destroy();
    }

    chart = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: ["Pemasukan", "Pengeluaran"],
        datasets: [{
          data: [masuk, keluar],
          backgroundColor: ["#4caf50", "#e53935"],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: "bottom"
          }
        }
      }
    });
  }

  // RENDER
  function render() {
    let filterType = document.getElementById("filterType")?.value || "semua";
    let filteredData = filterDataByDate(data, filterType);

    let list = document.getElementById("dataList");
    list.innerHTML = "";

    let masuk = 0;
    let keluar = 0;
    let lastDate = "";

    // SORT
    filteredData.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

    filteredData.forEach((item, index) => {

      if (item.jenis === "masuk") {
        masuk += item.nominal;
      } else {
        keluar += item.nominal;
      }

      if (item.tanggal !== lastDate) {
        list.innerHTML += `
          <div class="date-separator">
            <span>${item.tanggal}</span>
          </div>
        `;
        lastDate = item.tanggal;
      }

      let tipeClass = item.jenis === "masuk" ? "masuk" : "keluar";

      list.innerHTML += `
        <div class="item ${tipeClass}">
          <div class="content">
            <small>${item.tanggal}</small>
            <p>${item.ket}</p>
            <span>${formatRupiah(item.nominal)}</span>
          </div>
          <div class="aksi">
            <button onclick="editData(${data.indexOf(item)})">✏️</button>
            <button class="hapus" onclick="hapusData(${data.indexOf(item)})">🗑️</button>
          </div>
        </div>
      `;
    });

    // RECAP
    document.getElementById("totalMasuk").innerText = formatRupiah(masuk);
    document.getElementById("totalKeluar").innerText = formatRupiah(keluar);
    document.getElementById("saldo").innerText = formatRupiah(masuk - keluar);

    // 🔥 PANGGIL GRAFIK
    renderChart(masuk, keluar);
  }

  render();
});