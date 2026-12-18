const $ = (id) => document.getElementById(id);
      let sex = null;
      function selectSex(value) {
        sex = value;
        for (const id of ["m", "f"])
          $(id).setAttribute("aria-pressed", String(id === sex));
        calc();
      }
      function calc() {
        const h = Number($("h").value),
          w = Number($("w").value),
          a = Number($("age").value);
        let error = "";
        for (const [id, label] of [
          ["age", "年齡請填 18 至 120 的整數，未滿 18 歲不適用。"],
          ["h", "身高請填 100 至 230 公分，最多兩位小數。"],
          ["w", "體重請填 20 至 250 公斤，最多兩位小數。"],
        ]) {
          const field = $(id),
            invalid = !field.validity.valid;
          field.setAttribute("aria-invalid", String(invalid));
          if (invalid && !error) error = label;
        }
        $("err").textContent = error;
        if (error || !h || !w) {
          for (const id of ["bmi", "range", "ideal", "fat"])
            $(id).textContent = "—";
          $("cat").textContent = error ? "請確認資料" : "等待輸入";
          $("tip").textContent = error
            ? "修正後會自動更新。"
            : "請填寫身高與體重。";
          $("dot").hidden = true;
          $("res").style.setProperty("--tone", "var(--accent)");
          return;
        }
        const d = Math.round(h * 100) ** 2,
          n = Math.round(w * 100) * 1e6,
          b = n / d;
        const limits = [18.5, 24, 27],
          i = limits.filter((t) => n >= t * d).length;
        const rounded = b.toFixed(1),
          near = Number(rounded) >= limits[i];
        $("bmi").textContent = near ? "＜" + limits[i] : rounded;
        $("cat").textContent = ["體重過輕", "健康體位", "過重", "肥胖"][i];
        $("tip").textContent = near
          ? "接近分界，依未四捨五入的數值判讀。"
          : [
              "BMI 低於 18.5",
              "BMI 介於 18.5 至未滿 24",
              "BMI 介於 24 至未滿 27",
              "BMI 達 27 以上",
            ][i];
        $("res").style.setProperty("--tone", "var(--c" + i + ")");
        $("dot").hidden = false;
        $("dot").style.left = Math.min(100, Math.max(0, (b - 15) * 5)) + "%";
        $("ideal").textContent = ((22 * d) / 1e8).toFixed(1) + " 公斤";
        $("range").textContent =
          (Math.ceil((18.5 * d) / 1e7) / 10).toFixed(1) +
          " – " +
          ((Math.ceil((24 * d) / 1e7) - 1) / 10).toFixed(1);
        const fat = 1.2 * b + 0.23 * a - (sex === "m" ? 10.8 : 0) - 5.4;
        $("fat").textContent =
          !sex || !a
            ? "待填性別與年齡"
            : a > 83 || b < 13.9 || b > 40.9 || fat <= 0 || fat >= 100
              ? "超出估算範圍"
              : fat.toFixed(1) + "%";
      }
      for (const id of ["m", "f"])
        $(id).onclick = () => selectSex(id === sex ? null : id);
      for (const id of ["h", "w", "age"]) $(id).oninput = calc;
      $("sample").onclick = () => {
        $("age").value = "36";
        $("h").value = "155";
        $("w").value = "60";
        selectSex("f");
      };
      function resetCalculator(focus = false) {
        for (const id of ["h", "w", "age"]) $(id).value = "";
        selectSex(null);
        if (focus) $("h").focus();
      }
      $("clear").addEventListener("click", () => resetCalculator(true));
      // Clear values restored by the browser, including when returning from page history.
      window.addEventListener("pageshow", () => resetCalculator());
      resetCalculator();
      if (parent !== window) {
        document.body.classList.add("embedded");
        new ResizeObserver(() =>
          parent.postMessage(
            { type: "allage-bmi", height: document.body.offsetHeight },
            "*",
          ),
        ).observe(document.body);
      }