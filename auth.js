/* Xiaolin Chinese Teaching authentication helpers (Supabase JS v2). */
(() => {
  const config = window.XIAOLIN_SUPABASE_CONFIG || {};
  const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(config.url || "") &&
    typeof config.anonKey === "string" && config.anonKey.length > 30 &&
    !config.url.includes("YOUR-PROJECT") && !config.anonKey.includes("YOUR_");
  window.xiaolinAuth = {
    configured,
    client: configured && window.supabase
      ? window.supabase.createClient(config.url, config.anonKey, {
          auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
        })
      : null,
    redirectUrl() {
      return new URL("student-dashboard.html", window.location.href).toString();
    },
    showMessage(element, message, kind = "info") {
      if (!element) return;
      element.textContent = message;
      element.dataset.kind = kind;
      element.hidden = false;
    },
    async requireUser() {
      if (!this.configured || !this.client) {
        location.href = "student-login.html?next=" + encodeURIComponent(location.pathname + location.search);
        return null;
      }
      const { data, error } = await this.client.auth.getUser();
      if (error || !data.user) {
        location.href = "student-login.html?next=" + encodeURIComponent(location.pathname + location.search);
        return null;
      }
      return data.user;
    },
    async getProfile(userId) {
      const { data, error } = await this.client.from("profiles")
        .select("id, full_name, role, created_at").eq("id", userId).maybeSingle();
      if (error) throw error;
      return data;
    },
    async hasPremiumAccess(userId) {
      const { data, error } = await this.client.rpc("has_premium_access", { check_user_id: userId });
      if (error) throw error;
      return data === true;
    },
    async signOut() {
      if (this.client) await this.client.auth.signOut();
      location.href = "student-login.html";
    }
  };
})();
