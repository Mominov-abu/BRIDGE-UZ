(() => {
 const $=s=>document.querySelector(s);
 const client=window.bridgeSupabase;
 let mode="login";
 const message=$("#authMessage");
 function say(text,good=false){message.textContent=text;message.style.color=good?"#15966f":"#d17a36";}
 function setMode(next){
   mode=next;const signup=mode==="signup";
   $("#loginTab").classList.toggle("active",!signup);$("#signupTab").classList.toggle("active",signup);
   $("#nameField").hidden=!signup;$("#fullName").required=signup;
   $("#formTitle").textContent=signup?"BRIDGE UZ'ga qo‘shiling":"Xush kelibsiz!";
   $("#formSubtitle").textContent=signup?"Profilingizni yarating va xalqaro hamjamiyatga qo‘shiling.":"Hisobingizga kiring va hamjamiyatni davom ettiring.";
   $("#submitButton").textContent=signup?"Hisob yaratish ↗":"Kirish ↗";
   $("#resetPassword").hidden=signup;say("");
 }
 $("#loginTab").addEventListener("click",()=>setMode("login"));
 $("#signupTab").addEventListener("click",()=>setMode("signup"));
 $("#authForm").addEventListener("submit",async e=>{
   e.preventDefault();
   if(!client){say("Supabase hali sozlanmagan. js/supabase-config.js fayliga Project URL va anon key kiriting.");return;}
   const email=$("#email").value.trim(),password=$("#password").value;
   const submit=$("#submitButton");submit.disabled=true;submit.textContent="Kutilmoqda...";
   try{
     if(mode==="signup"){
       const full_name=$("#fullName").value.trim();
       const {data,error}=await client.auth.signUp({
          email,
            password,
            options:{
              data:{full_name},
              emailRedirectTo: window.location.origin + "/auth.html"
  }
});
       if(error)throw error;
       say(data.session?"Hisob yaratildi.":"Tasdiqlash havolasi emailingizga yuborildi. Emailingizni tekshiring.",true);
     }else{
       const {data,error}=await client.auth.signInWithPassword({email,password});
       if(error)throw error;
       say("Muvaffaqiyatli kirdingiz. Boshqaruv sahifasi keyingi bosqichda ulanadi.",true);
     }
   }catch(err){say(err.message||"Xatolik yuz berdi.");}
   finally{submit.disabled=false;submit.textContent=mode==="signup"?"Hisob yaratish ↗":"Kirish ↗";}
 });
 $("#resetPassword").addEventListener("click",async()=>{
   if(!client){say("Avval Supabase sozlamalarini kiriting.");return;}
   const email=$("#email").value.trim();if(!email){say("Avval emailingizni kiriting.");return;}
   const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
   say(error?error.message:"Parolni tiklash havolasi emailingizga yuborildi.",!error);
 });
 if(client){client.auth.getSession().then(({data})=>{if(data.session)say("Siz tizimga kirgansiz.",true);});}
})();