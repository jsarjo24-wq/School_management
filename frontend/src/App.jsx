import Login from './pages/Login'
import Register from './pages/Register'
import {useState} from 'react';
import {Routes, Route, Navigate} from 'react-router-dom'
import Layout from './components/Layout'
import Spinner from './components/Spinner'
import AlertMessage from './components/AlertMessage'
import SearchBar from './components/SearchBar'
import Pagination from './components/Pagination'


function Demo(){
    const [search, setSearch]=useState('')
    const [page, setPage]=useState(1)
    const [showAlert, setShowAlert]=useState(true)
    
    return(
        <>
        <h3>Layout</h3>
        <AlertMessage type='success'
        message={showAlert ? 'Studednt saved sucessfully' : ''}
        onclick={()=>setShowAlert(false)} />

       <div className='mb-3'>
        <SearchBar value={search} onChange={setSearch} placeholder='search student...'/>
       </div>
       <p>You typed: {search}</p>
       <Spinner message='Loading student...'/>

       <p className='test-center'>Current Page</p>
       <Pagination currentPage={page} totalPages={5} onPageChange={setPage} />



        </>
    )
}

function App(){
          return(
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route element={
                    <Layout userName='Demo User' role='admin' onLogout={()=>alert('Logout clicked')}/>
                }
                >
                    <Route path="/dashboard" element={<Demo />} />
                    <Route path="/students"  element={<h3>Students page</h3>} />
                    <Route path="/class"     element={<h3>Classes page</h3>}/>


                </Route>
                <Route path="*" element={<Navigate to="/dashboard"/>}/>

                
            </Routes>

          )}

          export default App

