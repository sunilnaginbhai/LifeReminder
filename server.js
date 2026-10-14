import app from "./app/app.js"
import connectDB from "./config/db.js";
connectDB()

app.listen(3000, () => {
    console.log("server runing in port 3000");
})
