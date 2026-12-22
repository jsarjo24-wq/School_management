function Navbar({userName, role, onLogout}){
    return(
        <nav className="navbar navbar-dark bg-primary px-3">
            <span className="navbar-brand mb-0 h1">School Management</span>
            {userName&&(
                <div className="d-flex align-items-center text-while gap-3">
             <span>
                {userName}{' '}
            <span className="badge bg-light text-primary text-capitalize">{role}</span>
            </span>
            <button className="btn btn-outline-light btn-sm" onclick={onLogout}>
                Logout
            </button>


                </div>
            )}
            </nav>
    )
}

export default Navbar