const express=require('express')
const userRouter=express.Router();

const {userAuth} = require("../middlewares/auth");
const connectionRequest = require("../models/connectionRequest");
const UserDevTinder = require("../models/user");

//Check the all Connections
userRouter.get("/user/Allconnections" , userAuth , async (req , res)=>{
    try{
    const userID=req.user._id;
    const connectionAll = await connectionRequest.find({
           $or:[
            {toUserId:userID , status:"accepted"},
            {fromUserId:userID , status:"accepted"}
           ],
        })        .populate("fromUserId" , ["firstName"  , "lastName" , "emailId" , "photoUrl" , "about" , "skills" , "isPremium"])
            .populate("toUserId" , ["firstName"  , "lastName" , "emailId" , "photoUrl" , "about" , "skills" , "isPremium"]);

    if(connectionAll.length==0){
        throw new Error("No Requests are Pending")
    }
    // const Details=await UserDevTinder.find({
    //         _id:connectionAll.fromUserId
    //     });

    //It is Correct for who Accepted 
    //When that Accepted guy goes they will see there own so we need to pass row.toUserId that


    // const data =connectionAll.map((row)=> row.fromUserId);

    const data=connectionAll.map((row)=>{
        if(row.fromUserId._id.toString()===userID.toString()){
           return row.toUserId;
        }
        return row.fromUserId;
    });
        res.send(data);
    }catch(err){
        res.status(404).send("Error : "+err); 
    }
});


//View or Check all Connections Recived
userRouter.get("/user/connections/recived" , userAuth , async (req , res)=>{
    try{
    const userID=req.user._id;
    const connectionAll = await connectionRequest.find({
            toUserId:userID,
            status:"interested"
        }).populate("fromUserId" , ["firstName"  , "lastName" , "photoUrl" , "about" , "skills"]);
    if(connectionAll.length==0){
        throw new Error("No Requests are Pending")
    }
        res.send(connectionAll);
    }catch(err){
        res.status(404).send("Error : "+err); 
    }
});

userRouter.get("/user/feed" , userAuth , async (req , res)=>{
    try{

        const loggedInUser=req.user;
        const page=parseInt(req.query.page)||1;
        let limit=parseInt(req.query.limit)||10;
        limit=limit>50?50:limit;


        const skip=(page-1)*limit;

        //find all Connections (sent+recived)
        const ConnectionRequests=await connectionRequest.find({
            $or:[
                {fromUserId:loggedInUser._id} ,{toUserId:loggedInUser._id}
            ]
        }).select("fromUserId  toUserId");

        const hideUsers=new Set();

        ConnectionRequests.forEach(req => {
            hideUsers.add(req.fromUserId.toString());
            hideUsers.add(req.toUserId.toString());
        });

        const users=await UserDevTinder.find({
            $and:[
                {_id : {$nin:Array.from(hideUsers)}},
                {_id : {$ne:loggedInUser._id}},
            ],
        }).select("firstName lastName emailId isPremium photoUrl skills about").skip(skip).limit(limit);
         res.send(users);
    }catch(err){
        res.status(400).send("ERROR : "+err);
    }
});
module.exports=userRouter;

