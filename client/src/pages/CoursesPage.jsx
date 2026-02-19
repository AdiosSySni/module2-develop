import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { deleteCourse, getCourses } from '../api/client'
import Layout from '../components/Layout'
import Pagination from '../components/Pagination'

export default function CoursesPage() {
	const navigate = useNavigate()
	const [courses, setCourses] = useState([])
	const [meta, setMeta] = useState({ current_page: 1, last_page: 1 })
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')
	const [deleteCourseId, setDeleteCourseId] = useState(null)

	const loadCourses = useCallback(async (page = 1) => {
		setLoading(true)
		setError('')
		try {
			const response = await getCourses(page)
			setCourses(response.data.data)
			setMeta(response.data.meta)
		} catch {
			setError('Не удалось загрузить список курсов')
		} finally {
			setLoading(false)
		}
	}, [])

	useEffect(() => {
		loadCourses(1)
	}, [loadCourses])

	const confirmDelete = async () => {
		try {
			await deleteCourse(deleteCourseId)
			setDeleteCourseId(null)
			loadCourses(meta.current_page)
		} catch (err) {
			const errorMessage = err.response?.data?.message || 'Не удалось удалить курс'
			alert(errorMessage)
			setDeleteCourseId(null)
		}
	}

	return (
		<Layout>
			<div className='page-header'>
				<h1 className='page-title'>Курсы</h1>
				<Link to='/admin/courses/create' className='btn btn-primary'>
					+ Создать курс
				</Link>
			</div>

			{error && <div className='alert alert-error'>{error}</div>}

			{loading ? (
				<div className='loading'>Загрузка...</div>
			) : courses.length === 0 ? (
				<div className='empty-state'>
					<p>Курсы не найдены.</p>
					<Link to='/admin/courses/create' className='btn btn-primary'>
						Создать первый курс
					</Link>
				</div>
			) : (
				<>
					<div className='table-wrapper'>
						<table className='table'>
							<thead>
								<tr>
									<th>#</th>
									<th>Обложка</th>
									<th>Название</th>
									<th>Длительность</th>
									<th>Цена</th>
									<th>Начало</th>
									<th>Окончание</th>
									<th>Действия</th>
								</tr>
							</thead>
							<tbody>
								{courses.map((course, index) => (
									<tr key={course.id}>
										<td>{(meta.current_page - 1) * 5 + index + 1}</td>
										<td>
											{course.cover_url ? (
												<img
													src={course.cover_url}
													alt={course.title}
													className='course-thumb'
												/>
											) : (
												<div className='no-thumb'>—</div>
											)}
										</td>
										<td>
											<Link to={`/admin/courses/${course.id}`} className='table-link'>
												{course.title}
											</Link>
										</td>
										<td>{course.duration} ч.</td>
										<td>{parseFloat(course.price).toFixed(2)} ₽</td>
										<td>{course.start_date}</td>
										<td>{course.end_date}</td>
										<td>
											<div className='action-btns'>
												<button
													className='btn btn-sm btn-secondary'
													onClick={() => navigate(`/admin/courses/${course.id}`)}>
													Просмотр
												</button>
												<button
													className='btn btn-sm btn-secondary'
													onClick={() => navigate(`/admin/courses/${course.id}/edit`)}>
													Изменить
												</button>
												<button
													className='btn btn-sm btn-danger'
													onClick={() => setDeleteCourseId(course.id)}>
													Удалить
												</button>
											</div>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>

					<Pagination
						currentPage={meta.current_page}
						lastPage={meta.last_page}
						onPageChange={loadCourses}
					/>
				</>
			)}

			{deleteCourseId && (
				<div className='modal-overlay' onClick={() => setDeleteCourseId(null)}>
					<div className='modal' onClick={e => e.stopPropagation()}>
						<h2 className='modal-title'>Удалить курс?</h2>
						<p className='modal-text'>
							Это действие нельзя отменить. Все уроки курса также будут удалены.
						</p>
						<div className='modal-actions'>
							<button
								className='btn btn-secondary'
								onClick={() => setDeleteCourseId(null)}>
								Отмена
							</button>
							<button className='btn btn-danger' onClick={confirmDelete}>
								Удалить
							</button>
						</div>
					</div>
				</div>
			)}
		</Layout>
	)
}
