export function Form({formTitle, formSchema, formData, handleChange, handleSubmit}) {
  return (
  <div className="flex items-start justify-start  md:items-center md:justify-center px-2 ">
    <div className="w-full max-w-4xl bg-white rounded-2xl shadow-lg shadow-deep-indigo-light p-8">
      {/* Title */}
      <h1 className="text-2xl font-bold text-center mb-3" style={{ color: "#4338CA" }}>
        {formTitle}
      </h1>

      <hr className="border-deep-indigo/60 mx-auto mb-4"/>
     
      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {formSchema.map((section, sIndex) => (
        <div key={sIndex} className="mb-8">
          <h2 className="text-lg font-semibold mb-4">{section.title}</h2>
          {section.fields.map((field, index) => (
            <div key={index} className="mb-4">
              {field.label && (
                <label
                  htmlFor={field.id}
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  {field.label}
                </label>
              )}

              {field.input === "textarea" && (
                <textarea
                  id={field.id}
                  name={field.id}
                  placeholder={field.placeholder}
                  disabled={field.disabled}
                  value={formData[field.id] || ""}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-deep-indigo rounded-lg focus:outline-none focus:ring-2"
                />
              )}

              {field.input === "select" && (
                <select
                  id={field.id}
                  name={field.id}
                  disabled={field.disabled}
                  value={formData[field.id] || ""}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-deep-indigo rounded-lg focus:outline-none focus:ring-2"
                >
                  {field.options.map((option, idx) => (
                    <option key={idx} value={option.value}>
                      {option.text}
                    </option>
                  ))}
                </select>
              )}

              {["text", "number", "email", "password", "datetime-local"].includes(field.input) && (
                <input
                  type={field.input}
                  id={field.id}
                  name={field.id}
                  placeholder={field.placeholder}
                  disabled={field.disabled}
                  value={formData[field.id] || ""}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-deep-indigo rounded-lg focus:outline-none focus:ring-2"
                />
              )}
            </div>
          ))}
        </div>
      ))}
       <div className="flex justify-center pt-4">
          <button
            type="submit"
            onClick={handleSubmit}
            className="place-items-center bg-deep-indigo/80 w-28 font-semibold text-white py-2 rounded-lg items-center transition hover:bg-deep-indigo"
          >
            Submit
          </button>
        </div>
      </form>
    </div>
  </div>
);

}
