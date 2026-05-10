// const errorHandler= (err,req,res,next)=>{
//     let statusCode=err.statusCode || 500;
//     let message=err.message || 'Server Error';
 
//     if(err.name==='CastError'){
//         message="Resource not Found";
//         statusCode=404;

//     }

//     if(err.code==11000){
//         const field=Object.keys(err.keyValue[0]);
//         message= `${field} already exists`;
//         statusCode=400;
//     }

//     if(err.name==='ValidateError'){
//         message=Object.values(err.errors).map(val=>val.message).join(', ');
//         statusCode=400;

//     }

//     if(err.code==='LIMIT_FILE_SIZE'){
//         message='File size exceeds the maximum size of 10MB';
//         statusCode=400;

//     }
//     if(err.nname=' JsonWebTokenError'){
//         message='Invalid token';
//         statusCode=401;
//     }

//     if(err.name===`TokenExpiredError`){
//         message='Token expired';
//         statusCode=401;

//     }
//     console.error('Error:',{
//         message: err.message,
//         stack: ProcessingInstruction.env.NODE_ENV === 'development' ? err.stack : undefined
//     });

//     res.status(statusCode).json({
//         success:false,
//         error:message,
//         statusCode,
//         ...(process.env.NODE_ENV === 'development' && {stack:err.stack })
//     });





    
// };
// export default errorHandler;



const errorHandler = (err, req, res, next) => {
    let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    if (err.statusCode) statusCode = err.statusCode;

    let message = err.message || 'Server Error';

    // Mongoose CastError
    if (err.name === 'CastError') {
        message = 'Resource not found';
        statusCode = 404;
    }

    // Duplicate key error
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        message = `${field} already exists`;
        statusCode = 400;
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        message = Object.values(err.errors)
            .map(val => val.message)
            .join(', ');
        statusCode = 400;
    }

    // Multer file size error
    if (err.code === 'LIMIT_FILE_SIZE') {
        message = 'File size exceeds the maximum size of 10MB';
        statusCode = 400;
    }

    // JWT invalid
    if (err.name === 'JsonWebTokenError') {
        message = 'Invalid token';
        statusCode = 401;
    }

    // JWT expired
    if (err.name === 'TokenExpiredError') {
        message = 'Token expired';
        statusCode = 401;
    }

    // Mongoose timeout / connection errors
    if (err.message && (err.message.includes('buffering timed out') || err.message.includes('ECONNREFUSED'))) {

        message = 'Database connection error. Please check if MongoDB is running and your MONGODB_URI is correct.';
        statusCode = 503; // Service Unavailable
    }

    console.error('DEBUG - Backend Error:', err);


    res.status(statusCode).json({
        success: false,
        error: message,
        statusCode,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
};

export default errorHandler;
