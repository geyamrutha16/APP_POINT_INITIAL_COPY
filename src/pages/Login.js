import React from 'react'
import { Link } from 'react-router-dom';

const Login = () => {
    return (
        <>
            <div className="container">
                <h1 className="m-2 text-center">
                    <span className="badge rounded-pill text-bg-primary">VERIFYPOINT</span>
                </h1>
            </div>
            <h1 className='m-5 text-center'>Login As</h1>
            <div className='m-5 d-flex justify-content-evenly align-items-center'>
                <div className="card p-2" style={{ width: "18rem" }}>
                    <img src="https://static.vecteezy.com/system/resources/previews/019/879/186/large_2x/user-icon-on-transparent-background-free-png.png" className="card-img-top" alt="..." />
                    <div className="card-body text-center">
                        <Link to="/login/admin" className="btn btn-primary">Admin</Link>
                    </div>
                </div>
                <div className="card p-2" style={{ width: "18rem" }}>
                    <img src="https://static.vecteezy.com/system/resources/previews/019/879/186/large_2x/user-icon-on-transparent-background-free-png.png" className="card-img-top" alt="..." />
                    <div className="card-body text-center">
                        <Link to="/login/operator" className="btn btn-primary">Operator</Link>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Login;

