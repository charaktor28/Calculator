window.onload = function () {
  let a = ''                    // первое число
  let b = ''                    // второе число
  let selectedOperation = null
  let fresh = false             // текущее число получено вычислением: новая цифра его заменит
  let repeat = null             // {op, value} для повторного нажатия "="
  const MAX_LENGTH = 16

  const outputElement = document.getElementById('result')
  const byId = id => document.getElementById(id)

  const valueElement = document.getElementById('value')
  const historyElement = document.getElementById('history')

  const show = value => { valueElement.textContent = (prefix() + value) || '0' }
  const note = text => { historyElement.textContent = text }
  // начало выражения, например "12 + "
  const prefix = () => selectedOperation ? `${a} ${selectedOperation} ` : ''

  // текущее число: b, если операция уже выбрана, иначе a
  const current = () => selectedOperation ? b : a
  function setCurrent(value) {
    if (selectedOperation) b = value
    else a = value
    show(value)
  }

  function reset() {
    a = ''
    b = ''
    selectedOperation = null
    fresh = false
    repeat = null
  }

  function fail(action) {
    note(action)
    reset()
    show('Ошибка')
  }

  // убирает "хвосты" вида 0.1 + 0.2 = 0.30000000000000004
  const format = number => Number(number.toPrecision(12)).toString()

  function calculate(x, op, y) {
    switch (op) {
      case 'x': return x * y
      case '+': return x + y
      case '-': return x - y
      case '/': return x / y
    }
  }

  // ввод цифр, точки и 000 (задание 8)
  function onDigitButtonClicked(digit) {
    let value = fresh ? '' : current()
    fresh = false
    repeat = null

    if (digit === '.') {
      if (value.includes('.')) return
      value = (value || '0') + '.'
    } else if (value === '' || value === '0' || value === '-0') {
      const minus = value.startsWith('-') ? '-' : ''
      value = minus + (digit === '000' ? '0' : digit)
    } else {
      value += digit
    }

    if (value.length <= MAX_LENGTH) {
      note('')
      setCurrent(value)
    }
  }

  document.querySelectorAll('[id^="btn_digit_"]').forEach(button => {
    button.onclick = () =>
      onDigitButtonClicked(button.id === 'btn_digit_dot' ? '.' : button.textContent)
  })

  // бинарные операции; цепочка 2 + 3 + 4 накапливает результат (задания 9 и 10)
  function onOperation(op) {
    if (a === '') return
    let done = ''
    if (selectedOperation && b !== '') {
      done = prefix() + b + ' ='
      const result = calculate(+a, selectedOperation, +b)
      if (!Number.isFinite(result)) return fail(prefix() + b)
      a = format(result)
    }
    selectedOperation = op
    b = ''
    note(done)
    show(b)
    fresh = false
    repeat = null
  }

  byId('btn_op_mult').onclick = () => onOperation('x')
  byId('btn_op_div').onclick = () => onOperation('/')
  byId('btn_op_plus').onclick = () => onOperation('+')
  byId('btn_op_minus').onclick = () => onOperation('-')

  // "=": повторные нажатия снова прибавляют (вычитают и т. д.) то же число
  byId('btn_op_equal').onclick = () => {
    let op, value
    if (selectedOperation && b !== '') {
      op = selectedOperation
      value = b
    } else if (!selectedOperation && repeat) {
      ({ op, value } = repeat)
    } else {
      return
    }
    const result = calculate(+a, op, +value)
    const expression = `${a} ${op} ${value} =`
    if (!Number.isFinite(result)) return fail(expression)
    note(expression)
    a = format(result)
    b = ''
    selectedOperation = null
    fresh = true
    repeat = { op, value }
    show(a)
  }

  byId('btn_op_clear').onclick = () => {
    reset()
    note('')
    show('0')
  }

  // задание 1: смена знака
  byId('btn_op_sign').onclick = () => {
    const value = current()
    if (value === '') return
    repeat = null
    note('')
    setCurrent(value.startsWith('-') ? value.slice(1) : '-' + value)
  }

  // задание 3: стереть последнюю цифру
  byId('btn_op_back').onclick = () => {
    let value = current()
    if (value === '') return
    value = value.includes('e') ? '' : value.slice(0, -1)
    if (value === '-') value = ''
    fresh = false
    repeat = null
    note('')
    setCurrent(value)
  }

  // операции над одним числом
  function applyUnary(fn, label) {
    if (current() === '') return
    const action = prefix() + label(current())
    const result = fn(+current())
    if (!Number.isFinite(result)) return fail(action)
    note(action)
    fresh = true
    repeat = null
    setCurrent(format(result))
  }

  function factorial(n) {
    if (!Number.isInteger(n) || n < 0 || n > 170) return NaN
    let result = 1
    for (let i = 2; i <= n; i++) result *= i
    return result
  }

  // задание 2: при + и - процент берётся от первого числа (200 + 10% = 220)
  byId('btn_op_percent').onclick = () => applyUnary(n =>
    selectedOperation === '+' || selectedOperation === '-' ? +a * n / 100 : n / 100,
    n => selectedOperation === '+' || selectedOperation === '-' ? `${n}% от ${a}` : `${n}%`)

  byId('btn_op_sqrt').onclick = () => applyUnary(Math.sqrt, n => `√(${n})`)  // задание 5
  byId('btn_op_square').onclick = () => applyUnary(n => n * n, n => `(${n})²`)  // задание 6
  byId('btn_op_fact').onclick = () => applyUnary(factorial, n => `(${n})!`)  // задание 7

  // задания 4 и 11: смена цвета фона и окна результата по кругу
  function colorSwitcher(element, colors) {
    let index = 0
    return () => {
      index = (index + 1) % colors.length
      element.style.background = colors[index]
    }
  }

  byId('btn_theme_page').onclick =
    colorSwitcher(document.body, ['#ffffff', '#e3f2fd', '#e8f5e9', '#fff3e0', '#202124'])
  byId('btn_theme_screen').onclick =
    colorSwitcher(outputElement, ['#494949', '#1565c0', '#2e7d32', '#6a1b9a', '#000000'])
}
