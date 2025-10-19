const express=require("express");
const cors=require("cors");
const mysql=require("mysql");

const app=express();
app.use(cors());
app.use(express.json());

const db=mysql.createConnection({
    host:"localhost",
    user:"root",
    password:"",
    database:"todo_db"
});

db.connect((err)=>{
    if(err){
        console.error("Database connection failed:",err);
        return;
    }
    console.log("Connected to MySQL");
});

app.get("/tasks",(req,res)=>{
    const sql="SELECT * FROM tasks ORDER BY id DESC";
    db.query(sql,(err,results)=>{
        if(err) return res.status(500).json({error:"Database error"});
        res.json(results);
    });
});


app.post("/create",(req,res)=>{
    const{text}=req.body;
    if(!text || !text.trim()) return res.status(400).json({error:"Text required"});

    const sql="INSERT INTO tasks(text,completed) VALUES (?,0)";
    db.query(sql, [text.trim()],(err,result)=>{
        if(err) return res.status(500).json({error:err});
        res.json({message:"Task added",id:result.insertId});
    });
});


app.put("/update/:id",(req,res)=>{
    const id=req.params.id;
    const {text,completed}=req.body;
    const sql="UPDATE tasks SET text=?,completed=? WHERE id=?";
    const comp=completed === undefined ?0:(completed?1:0);
    db.query(sql,[text ||"",comp,id],(err,result)=>{
        if(err) return res.status(500).json({error:err});
        res.json({message:"Task updated"});
    });
});


app.delete("/task/:id",(req,res)=>{
    const id=req.params.id;
    const sql="DELETE FROM tasks WHERE id=?";
    db.query(sql,[id],(err,result)=>{
        if(err) return res.status(500).json({error:err});
        res.json({message:"Task deleted"});
    });
});


const PORT=8081;
app.listen(PORT,()=>{
    console.log(`Server running on http://localhost:${PORT}/`);
});